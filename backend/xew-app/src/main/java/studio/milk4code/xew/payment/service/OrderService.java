package studio.milk4code.xew.payment.service;

import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.api.EventSheets;
import studio.milk4code.xew.event.api.OrderSheet;
import studio.milk4code.xew.identity.api.Contacts;
import studio.milk4code.xew.notification.api.WhatsAppMessenger;
import studio.milk4code.xew.payment.domain.Payment;
import studio.milk4code.xew.payment.dto.response.OrderResponse;
import studio.milk4code.xew.payment.dto.response.OrderResponse.State;
import studio.milk4code.xew.payment.dto.response.PaymentPageResponse;
import studio.milk4code.xew.payment.repository.PaymentRepository;

/** Les commandes, vues par l'équipe Xew : l'argent envoyé de téléphone à téléphone se confirme ici, à la main. */
@Service
public class OrderService {
    private final PaymentRepository payments;
    private final PaymentLedger ledger;
    private final PaymentService pages;
    private final TransferSettings transfer;
    private final EventSheets events;
    private final Contacts contacts;
    private final WhatsAppMessenger whatsApp;
    private final String webUrl;
    private final String teamPhone;

    OrderService(PaymentRepository payments, PaymentLedger ledger, PaymentService pages, TransferSettings transfer, EventSheets events, Contacts contacts, WhatsAppMessenger whatsApp,
            @Value("${xew.web-url}") String webUrl, @Value("${xew.team-phone}") String teamPhone) {
        this.payments = payments;
        this.ledger = ledger;
        this.pages = pages;
        this.transfer = transfer;
        this.events = events;
        this.contacts = contacts;
        this.whatsApp = whatsApp;
        this.webUrl = webUrl;
        this.teamPhone = teamPhone;
    }

    /** « J'ai envoyé l'argent » : ce n'est qu'une parole. Rien n'est payé tant que l'équipe n'a pas regardé son compte. */
    public PaymentPageResponse announce(String token) {
        if (!transfer.isOpen()) throw new BusinessException(HttpStatus.CONFLICT, "Ce moyen de paiement n'est pas ouvert");
        var payment = ledger.announceTransfer(token);
        // Appuyer deux fois ne réveille l'équipe qu'une fois.
        if (payment != null && !teamPhone.isBlank()) {
            whatsApp.sendNow(teamPhone, "Xew : %s dit avoir envoyé %d F. Regarde ton Wave, puis confirme.\n%s/commandes".formatted(payment.getReference(), payment.getSentXof(), webUrl));
        }
        return pages.page(token);
    }

    public List<OrderResponse> list() {
        return payments.findOrders().stream().map(this::order).toList();
    }

    public OrderResponse received(UUID eventId, int amountXof) {
        var order = order(ledger.confirmTransfer(eventId, amountXof));
        return order.told(tell(order, "Xew : ton paiement de %d F est bien reçu, jërëjëf ! Ajoute tes photos et la position du lieu ici :\n%s".formatted(amountXof, link(eventId))));
    }

    public OrderResponse notFound(UUID eventId) {
        var order = order(ledger.transferNotFound(eventId));
        return order.told(tell(order, "Xew : nous ne trouvons pas encore ton paiement %s. Vérifie dans Wave que l'argent est bien parti, puis touche de nouveau « J'ai envoyé l'argent » ici :\n%s".formatted(order.reference(), link(eventId))));
    }

    private String link(UUID eventId) {
        return webUrl + "/creer?fete=" + eventId;
    }

    private boolean tell(OrderResponse order, String message) {
        return order.phone() != null && whatsApp.sendNow(order.phone(), message);
    }

    private OrderResponse order(Payment p) {
        var e = events.order(p.getEventId());
        var d = e.details();
        String phone = e.ownerId() == null ? null : contacts.phoneOf(e.ownerId()).orElse(null);
        return new OrderResponse(p.getEventId(), p.getReference(), state(p, e), d.names(), d.deliverables(), !d.memories().isEmpty(), d.style(), e.acceptedXof(), p.getSentXof(), e.paidXof(),
                phone, p.getSentAt() != null ? p.getSentAt() : p.getPaidAt(), e.published() ? e.slug() : null, e.replies(), null);
    }

    private static State state(Payment p, OrderSheet e) {
        if (p.isPaid()) return e.published() ? State.ONLINE : State.PAID;
        return p.isNotFound() ? State.NOT_FOUND : State.TO_CHECK;
    }
}
