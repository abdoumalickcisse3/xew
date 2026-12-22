package studio.milk4code.xew.event.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import studio.milk4code.xew.event.domain.Event;
import studio.milk4code.xew.event.domain.EventDetails;

/** Seulement ce que les invités voient, jamais le reste de la fiche. */
public record PublicEventResponse(
        @NotNull String slug,
        @NotNull EventDetails.Type type,
        EventDetails.Religion religion,
        @NotNull List<String> names,
        @NotNull List<EventDetails.Moment> moments,
        EventDetails.Location location,
        @NotNull List<String> photos) {

    public static PublicEventResponse from(Event event) {
        var d = event.getDetails();
        return new PublicEventResponse(event.getSlug(), d.type(), d.religion(), d.names(), d.moments(), d.location(), d.photos());
    }
}
