package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.domain.Event;

/** Seulement ce que les invités voient, jamais le reste de la fiche. */
public record PublicEventResponse(
        @NotNull String slug,
        @NotNull EventDetails.Type type,
        EventDetails.Religion religion,
        @NotNull List<String> names,
        @NotNull List<EventDetails.Moment> moments,
        EventDetails.Location location,
        EventDetails.Style style,
        @NotNull List<UUID> photos,
        /** L'album souvenir, vide sans la formule « site et souvenirs ». */
        @NotNull List<MemoryPhotoResponse> memories,
        /** Faux quand le client n'a pris que des affiches : elles ne doivent alors mener à aucune page. */
        @NotNull Boolean site) {

    public static PublicEventResponse from(Event event, List<UUID> photos, List<MemoryPhotoResponse> memories) {
        var d = event.getDetails();
        return new PublicEventResponse(event.getSlug(), d.type(), d.religion(), d.names(), d.moments(), d.location(), d.style(), photos, memories, d.deliverables().contains(EventDetails.Deliverable.SITE));
    }
}
