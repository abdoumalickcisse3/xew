package studio.milk4code.xew.event.service;

import static studio.milk4code.xew.event.api.EventDetails.Deliverable.GUEST_PDF;
import static studio.milk4code.xew.event.api.EventDetails.Deliverable.POSTER;
import static studio.milk4code.xew.event.api.EventDetails.Deliverable.SITE;
import static studio.milk4code.xew.event.api.EventDetails.Deliverable.VIDEO;

import java.util.ArrayList;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.common.security.Secrets;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.dto.response.PreviewResponse;
import studio.milk4code.xew.event.dto.response.PreviewResponse.Piece;
import studio.milk4code.xew.event.dto.response.PublicEventResponse;
import studio.milk4code.xew.identity.api.CurrentUser;

/** L'invitation avant sa mise en ligne. Le lien est signé : seul le client peut le demander, et seul celui qui l'a peut l'ouvrir. */
@Service
public class PreviewService {
    private final EventService events;
    private final Secrets secrets;

    PreviewService(EventService events, Secrets secrets) {
        this.events = events;
        this.secrets = secrets;
    }

    public PreviewResponse of(CurrentUser user, UUID eventId) {
        var event = events.get(user, eventId);
        if (!user.isAdmin() && event.paidXof() == null) throw new BusinessException(HttpStatus.PAYMENT_REQUIRED, "Il faut d'abord payer la formule");
        if (!event.missing().isEmpty()) throw BusinessException.invalid("Il manque encore des informations sur la fête. Dis-les à Xew, puis reviens ici");
        var d = event.details();
        boolean site = d.deliverables().contains(SITE);
        // Seul le mariage a un modèle de site et de vidéo pour l'instant.
        boolean modelled = d.type() == EventDetails.Type.WEDDING;
        var ready = new ArrayList<Piece>();
        var later = new ArrayList<Piece>();
        if (site) (modelled ? ready : later).add(Piece.SITE);
        if (site || d.deliverables().contains(POSTER)) {
            ready.add(Piece.STORY);
            ready.add(Piece.PRINT);
        }
        if (site || d.deliverables().contains(VIDEO)) (modelled ? ready : later).add(Piece.VIDEO);
        if (site || d.deliverables().contains(GUEST_PDF)) later.add(Piece.GUEST_PDF);
        return new PreviewResponse(eventId + "." + signature(eventId.toString()), ready, later);
    }

    public PublicEventResponse open(String token) {
        int dot = token.indexOf('.');
        if (dot < 0 || !Secrets.same(token.substring(dot + 1), signature(token.substring(0, dot)))) throw BusinessException.notFound("Aperçu introuvable");
        return events.guestView(UUID.fromString(token.substring(0, dot)));
    }

    private String signature(String id) {
        return secrets.fingerprint("preview:" + id).substring(0, 32);
    }
}
