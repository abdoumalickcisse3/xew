package studio.milk4code.xew.payment.service;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import studio.milk4code.xew.audit.api.AuditLog;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.api.EventErasing;
import studio.milk4code.xew.event.api.EventSheet;
import studio.milk4code.xew.event.api.EventSheets;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.payment.domain.Payment;
import studio.milk4code.xew.payment.domain.PaymentAttempt;
import studio.milk4code.xew.payment.domain.PaymentAttempt.Status;
import studio.milk4code.xew.payment.domain.PaymentMethod;
import studio.milk4code.xew.payment.provider.PaymentProvider;
import studio.milk4code.xew.payment.repository.PaymentAttemptRepository;
import studio.milk4code.xew.payment.repository.PaymentRepository;

/** Les écritures du paiement. Aucun appel à un opérateur ici : la base n'attend jamais le réseau. */
@Service
@Transactional
class PaymentLedger {
    private static final Logger LOG = LoggerFactory.getLogger(PaymentLedger.class);
    private static final SecureRandom RANDOM = new SecureRandom();
    /** Il faut le temps d'ouvrir l'application de l'opérateur et de taper son code. */
    private static final Duration TO_PAY = Duration.ofMinutes(5);

    private final PaymentRepository payments;
    private final PaymentAttemptRepository attempts;
    private final EventSheets events;
    private final AuditLog audit;
    private final Clock clock;

    PaymentLedger(PaymentRepository payments, PaymentAttemptRepository attempts, EventSheets events, AuditLog audit, Clock clock) {
        this.payments = payments;
        this.attempts = attempts;
        this.events = events;
        this.audit = audit;
        this.clock = clock;
    }

    /** Le paiement et la fiche lus ensemble, avec le dernier passage chez un opérateur s'il est encore ouvert. */
    record View(Payment payment, EventSheet event, PaymentAttempt open) {}

    String link(CurrentUser user, UUID eventId) {
        var event = events.get(user, eventId);
        if (event.acceptedXof() == null && event.paidXof() == null) throw notAgreed();
        payments.createOnce(eventId, newToken());
        return payments.findByEventId(eventId).orElseThrow().getToken();
    }

    @Transactional(readOnly = true)
    View view(String token) {
        var payment = find(token);
        return new View(payment, events.forPayment(payment.getEventId()), attempts.findByPaymentIdAndStatus(payment.getId(), Status.OPEN).orElse(null));
    }

    /** Ce qu'il faut faire pour ouvrir un paiement : rien si celui en cours convient, sinon fermer l'ancien ou lancer le nouveau. */
    record Next(PaymentAttempt attempt, Step step) {}

    enum Step { DONE, CLOSE_FIRST, LAUNCH }

    Next begin(String token, PaymentMethod method) {
        // L'état se lit après le verrou, jamais avant.
        var payment = payments.lock(payments.idOf(token).orElseThrow(PaymentLedger::unknown));
        if (payment.isPaid()) return new Next(null, Step.DONE);
        var amount = events.forPayment(payment.getEventId()).acceptedXof();
        if (amount == null) throw notAgreed();
        var open = attempts.findByPaymentIdAndStatus(payment.getId(), Status.OPEN).orElse(null);
        if (open == null) return new Next(attempts.save(new PaymentAttempt(payment.getId(), method, amount)), Step.LAUNCH);
        if (open.usableFor(method, amount, clock.instant().plus(TO_PAY))) return new Next(open, Step.DONE);
        // Un autre clic vient de partir chez l'opérateur, sa réponse arrive.
        if (open.getProviderId() == null) throw new BusinessException(HttpStatus.CONFLICT, "Le paiement s'ouvre. Attends quelques secondes, puis réessaie.");
        return new Next(open, Step.CLOSE_FIRST);
    }

    void launched(UUID attemptId, PaymentProvider.Checkout checkout) {
        attempts.findById(attemptId).orElseThrow().launched(checkout.providerId(), checkout.launchUrl(), checkout.expiresAt());
    }

    /** L'opérateur n'a jamais donné d'adresse : personne n'a pu payer ce passage. */
    void neverLaunched(UUID attemptId) {
        var attempt = lock(attemptId);
        if (attempt.getStatus() == Status.OPEN && attempt.getProviderId() == null) attempt.close(Status.FAILED, null);
    }

    /**
     * Le seul endroit qui déclare une fête payée. Peut être appelé plusieurs fois pour le même paiement,
     * dans n'importe quel ordre : la première réussite compte, les suivantes ne changent rien.
     */
    void settle(UUID attemptId, PaymentProvider.Outcome outcome) {
        var attempt = lock(attemptId);
        if (attempt.getStatus() == Status.SUCCEEDED || attempt.getStatus() == Status.REVIEW) return;
        switch (outcome.result()) {
            case OPEN -> { }
            case EXPIRED -> attempt.close(Status.EXPIRED, null);
            case SUCCEEDED -> succeed(attempt, outcome);
        }
    }

    private void succeed(PaymentAttempt attempt, PaymentProvider.Outcome outcome) {
        var payment = payments.findById(attempt.getPaymentId()).orElseThrow();
        boolean exact = outcome.amountXof() == attempt.getAmountXof() && "XOF".equals(outcome.currency());
        // De l'argent arrivé après l'effacement de la fête se rend à la main.
        if (payment.isPaid() || !exact || payment.getEventId() == null) {
            attempt.close(Status.REVIEW, outcome.transactionId());
            audit.record("xew", payment.isPaid() ? "PAYMENT_TWICE" : exact ? "PAYMENT_WITHOUT_EVENT" : "PAYMENT_WRONG_AMOUNT", attempt.getId());
            LOG.error("Argent reçu à vérifier : passage {}, {} {} reçus pour {} XOF attendus, déjà payé : {}",
                    attempt.getId(), outcome.amountXof(), outcome.currency(), attempt.getAmountXof(), payment.isPaid());
            return;
        }
        attempt.close(Status.SUCCEEDED, outcome.transactionId());
        payment.pay(attempt.getAmountXof(), clock.instant());
        events.markPaid(payment.getEventId(), attempt.getAmountXof());
        audit.record("xew", "PAYMENT_RECEIVED", attempt.getId());
    }

    /** Rend le paiement si l'annonce est nouvelle, rien si elle est déjà connue ou si tout est payé. */
    Payment announceTransfer(String token) {
        var payment = payments.lock(payments.idOf(token).orElseThrow(PaymentLedger::unknown));
        if (payment.isPaid()) return null;
        var amount = events.forPayment(payment.getEventId()).acceptedXof();
        if (amount == null) throw notAgreed();
        if (payment.isSent(amount)) return null;
        payment.announce(amount, clock.instant());
        audit.record("client", "TRANSFER_ANNOUNCED", payment.getId());
        return payment;
    }

    /** L'équipe Xew a vu l'argent sur son compte. */
    Payment confirmTransfer(UUID eventId, int amountXof) {
        var payment = lockUnpaid(eventId);
        var accepted = events.forPayment(eventId).acceptedXof();
        if (accepted == null || accepted != amountXof) throw new BusinessException(HttpStatus.CONFLICT, "Le client a changé sa formule. Recharge la page avant de confirmer.");
        payment.pay(amountXof, clock.instant());
        events.markPaid(eventId, amountXof);
        audit.record("xew", "TRANSFER_RECEIVED", payment.getId());
        return payment;
    }

    Payment transferNotFound(UUID eventId) {
        var payment = lockUnpaid(eventId);
        payment.notFound(clock.instant());
        audit.record("xew", "TRANSFER_NOT_FOUND", payment.getId());
        return payment;
    }

    /** Une fête ne s'efface pas pendant que son argent est en route. Ensuite, le paiement reste sans la fête, pour les comptes. */
    @EventListener
    void beforeErasing(EventErasing erasing) {
        var id = payments.idOfEvent(erasing.eventId()).orElse(null);
        if (id == null) return;
        var payment = payments.lock(id);
        if (payment.isPaid()) return;
        boolean onItsWay = payment.getSentAt() != null && !payment.isNotFound() || attempts.findByPaymentIdAndStatus(id, Status.OPEN).isPresent();
        if (onItsWay) throw new BusinessException(HttpStatus.CONFLICT, "Ton paiement est en cours de vérification. Tu pourras effacer la fête juste après.");
    }

    private Payment lockUnpaid(UUID eventId) {
        var payment = payments.lock(payments.idOfEvent(eventId).orElseThrow(PaymentLedger::unknown));
        if (payment.isPaid()) throw new BusinessException(HttpStatus.CONFLICT, "Cette fête est déjà payée");
        return payment;
    }

    @Transactional(readOnly = true)
    PaymentAttempt lastAttempt(String token) {
        return attempts.findFirstByPaymentIdOrderByCreatedAtDesc(find(token).getId()).orElse(null);
    }

    @Transactional(readOnly = true)
    PaymentAttempt byProviderId(String providerId) {
        return attempts.findByProviderId(providerId).orElse(null);
    }

    /** Les passages dont l'opérateur n'a rien dit depuis un moment. */
    @Transactional(readOnly = true)
    List<PaymentAttempt> waitingSince(Duration age) {
        return attempts.findTop50ByStatusAndCreatedAtBeforeOrderByCreatedAt(Status.OPEN, clock.instant().minus(age));
    }

    /** Verrouille le paiement avant de lire le passage, toujours dans cet ordre. */
    private PaymentAttempt lock(UUID attemptId) {
        payments.lock(attempts.paymentIdOf(attemptId));
        return attempts.findById(attemptId).orElseThrow();
    }

    private Payment find(String token) {
        return payments.findByToken(token).filter(p -> p.getEventId() != null).orElseThrow(PaymentLedger::unknown);
    }

    private static BusinessException unknown() {
        return BusinessException.notFound("Paiement introuvable");
    }

    private static BusinessException notAgreed() {
        return new BusinessException(HttpStatus.CONFLICT, "Le prix n'est pas encore accepté. Reviens à ta fiche pour l'accepter.");
    }

    private static String newToken() {
        var bytes = new byte[24];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
