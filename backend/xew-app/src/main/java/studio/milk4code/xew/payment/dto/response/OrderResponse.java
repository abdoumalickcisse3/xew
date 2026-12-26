package studio.milk4code.xew.payment.dto.response;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import studio.milk4code.xew.event.api.EventDetails;

/** Une commande. Si `acceptedXof` n'est plus `sentXof`, le client a changé de formule après avoir envoyé l'argent. */
public record OrderResponse(
        @NotNull UUID eventId,
        @NotNull String reference,
        @NotNull State state,
        @NotNull List<String> names,
        @NotNull Set<EventDetails.Deliverable> deliverables,
        @NotNull Boolean memories,
        EventDetails.Style style,
        Integer acceptedXof,
        Integer sentXof,
        Integer paidXof,
        String phone,
        @NotNull Instant at,
        /** L'adresse de l'invitation, une fois en ligne. */
        String slug,
        @NotNull Long replies,
        /** Après une confirmation : le client a-t-il reçu son message WhatsApp ? */
        Boolean told) {

    public enum State { TO_CHECK, NOT_FOUND, PAID, ONLINE }

    public OrderResponse told(boolean told) {
        return new OrderResponse(eventId, reference, state, names, deliverables, memories, style, acceptedXof, sentXof, paidXof, phone, at, slug, replies, told);
    }
}
