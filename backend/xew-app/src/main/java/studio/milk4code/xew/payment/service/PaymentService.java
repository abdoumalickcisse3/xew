package studio.milk4code.xew.payment.service;

import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.payment.domain.PaymentAttempt;
import studio.milk4code.xew.payment.domain.PaymentMethod;
import studio.milk4code.xew.payment.dto.response.PaymentLinkResponse;
import studio.milk4code.xew.payment.dto.response.PaymentPageResponse;
import studio.milk4code.xew.payment.dto.response.PaymentPageResponse.OpenAttempt;
import studio.milk4code.xew.payment.dto.response.PaymentPageResponse.Status;
import studio.milk4code.xew.payment.provider.PaymentProvider;
import studio.milk4code.xew.payment.provider.PaymentProvider.Unavailable;
import studio.milk4code.xew.payment.service.PaymentLedger.Step;

/**
 * Le chemin d'un paiement. Une seule règle : c'est l'opérateur qui dit si l'argent est arrivé, et c'est nous qui allons
 * le lui demander. Ni la page, ni l'application, ni le retour du navigateur, ni un message reçu ne suffisent.
 */
@Service
public class PaymentService {
    private static final Logger LOG = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentLedger ledger;
    private final Map<PaymentMethod, PaymentProvider> providers;
    private final TransferSettings transfer;
    private final boolean simulated;
    private final String webUrl;

    PaymentService(PaymentLedger ledger, List<PaymentProvider> providers, TransferSettings transfer, @Value("${xew.payment.simulator}") boolean simulated, @Value("${xew.web-url}") String webUrl) {
        this.ledger = ledger;
        this.providers = providers.stream().collect(Collectors.toMap(PaymentProvider::method, Function.identity()));
        this.transfer = transfer;
        this.simulated = simulated;
        this.webUrl = webUrl;
    }

    public PaymentLinkResponse link(CurrentUser user, UUID eventId) {
        return new PaymentLinkResponse(ledger.link(user, eventId));
    }

    public PaymentPageResponse page(String token) {
        var view = ledger.view(token);
        var details = view.event().details();
        boolean paid = view.payment().isPaid();
        var amount = paid ? view.payment().getPaidXof() : view.event().acceptedXof();
        var status = paid ? Status.PAID : amount == null ? Status.NOT_AGREED : Status.TO_PAY;
        var open = view.open();
        // Un passage ouvert pour un ancien prix ne se reprend pas.
        boolean resumable = status == Status.TO_PAY && open != null && open.getLaunchUrl() != null && open.getAmountXof() == amount;
        return new PaymentPageResponse(status, amount, details.deliverables(), !details.memories().isEmpty(),
                Arrays.stream(PaymentMethod.values()).filter(providers::containsKey).toList(),
                resumable ? new OpenAttempt(open.getMethod(), open.getLaunchUrl()) : null,
                status == Status.TO_PAY ? transfer.of(view.payment(), amount) : null, simulated);
    }

    public PaymentPageResponse start(String token, PaymentMethod method) {
        var provider = providers.get(method);
        if (provider == null) throw new BusinessException(HttpStatus.CONFLICT, method.label() + " n'est pas encore disponible.");
        try {
            var next = ledger.begin(token, method);
            if (next.step() == Step.CLOSE_FIRST) {
                close(next.attempt());
                next = ledger.begin(token, method);
                if (next.step() == Step.CLOSE_FIRST) {
                    throw new BusinessException(HttpStatus.CONFLICT, "Un paiement " + next.attempt().getMethod().label() + " est en cours. Attends sa réponse avant d'essayer autrement.");
                }
            }
            if (next.step() == Step.LAUNCH) launch(provider, next.attempt(), token);
        } catch (Unavailable e) {
            throw unavailable(method, e);
        }
        return page(token);
    }

    /** « J'ai payé » : on demande tout de suite à l'opérateur, sans attendre son message. */
    public PaymentPageResponse check(String token) {
        var last = ledger.lastAttempt(token);
        if (last != null && last.getStatus() != PaymentAttempt.Status.SUCCEEDED) {
            try {
                refresh(last);
            } catch (Unavailable e) {
                throw unavailable(last.getMethod(), e);
            }
        }
        return page(token);
    }

    /** Un opérateur annonce du nouveau. On va vérifier chez lui : son message seul ne prouve rien. */
    public void announced(String providerId) {
        var attempt = ledger.byProviderId(providerId);
        if (attempt == null) {
            LOG.warn("Annonce pour un paiement inconnu : {}", providerId);
            return;
        }
        try {
            refresh(attempt);
        } catch (Unavailable e) {
            // L'opérateur réessaiera tant que nous n'avons pas répondu « bien reçu ».
            throw unavailable(attempt.getMethod(), e);
        }
    }

    /** Filet de sécurité : si un message s'est perdu, l'argent reçu est quand même vu. */
    @Scheduled(initialDelayString = "PT1M", fixedDelayString = "PT1M")
    public void recheck() {
        for (var attempt : ledger.waitingSince(Duration.ofMinutes(2))) {
            try {
                if (attempt.getProviderId() == null) ledger.neverLaunched(attempt.getId());
                else refresh(attempt);
            } catch (RuntimeException e) {
                LOG.warn("Passage {} pas encore vérifié : {}", attempt.getId(), e.getMessage());
            }
        }
    }

    private void launch(PaymentProvider provider, PaymentAttempt attempt, String token) {
        try {
            ledger.launched(attempt.getId(), provider.create(attempt.getId(), attempt.getAmountXof(), webUrl + "/payer/" + token));
        } catch (RuntimeException e) {
            ledger.neverLaunched(attempt.getId());
            throw e;
        }
    }

    private void refresh(PaymentAttempt attempt) {
        if (attempt.getProviderId() != null) ledger.settle(attempt.getId(), provider(attempt).fetch(attempt.getProviderId()));
    }

    private void close(PaymentAttempt attempt) {
        ledger.settle(attempt.getId(), provider(attempt).cancel(attempt.getProviderId()));
    }

    private PaymentProvider provider(PaymentAttempt attempt) {
        var provider = providers.get(attempt.getMethod());
        if (provider == null) throw new Unavailable("Opérateur retiré de la configuration : " + attempt.getMethod(), null);
        return provider;
    }

    private static BusinessException unavailable(PaymentMethod method, Unavailable e) {
        LOG.error("{} ne répond pas", method.label(), e);
        return new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, method.label() + " ne répond pas pour le moment. Réessaie dans un instant.");
    }
}
