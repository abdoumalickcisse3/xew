package studio.milk4code.xew.event.api;

import java.util.UUID;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.event.dto.response.EventResponse;
import studio.milk4code.xew.event.service.EventService;
import studio.milk4code.xew.identity.api.CurrentUser;

/** La porte d'entrée des autres domaines vers les fêtes. Les mêmes contrôles s'appliquent que par l'API. */
@Component
public class EventSheets {
    private final EventService events;

    EventSheets(EventService events) {
        this.events = events;
    }

    public EventSheet get(CurrentUser user, UUID id) {
        return sheet(events.get(user, id));
    }

    /** Crée la fête à la première information, puis la met à jour. */
    public EventSheet save(CurrentUser user, UUID idOrNull, EventDetails details) {
        return sheet(idOrNull == null ? events.create(user, details) : events.update(user, idOrNull, details));
    }

    /** Le client dit oui au prix de sa fête, tel que le serveur le calcule. */
    public EventSheet acceptPrice(CurrentUser user, UUID id, int priceXof) {
        return sheet(events.acceptPrice(user, id, priceXof));
    }

    /** Pour le paiement seulement : la page de paiement n'a pas de personne connectée. */
    public EventSheet forPayment(UUID id) {
        return sheet(events.get(CurrentUser.XEW_TEAM, id));
    }

    /** Pour la liste des commandes de l'équipe Xew. */
    public OrderSheet order(UUID id) {
        return events.order(id);
    }

    public void markPaid(UUID id, int amountXof) {
        events.markPaid(id, amountXof);
    }

    private static EventSheet sheet(EventResponse e) {
        return new EventSheet(e.id(), e.details(), e.missing(), e.priceXof(), e.acceptedXof(), e.paidXof(), e.photos());
    }
}
