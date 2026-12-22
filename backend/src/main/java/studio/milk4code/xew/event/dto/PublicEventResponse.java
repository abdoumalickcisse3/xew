package studio.milk4code.xew.event.dto;

import java.util.List;
import studio.milk4code.xew.event.domain.Event;
import studio.milk4code.xew.event.domain.EventDetails;

/** Seulement ce que les invités voient, jamais le reste de la fiche. */
public record PublicEventResponse(
        String slug,
        EventDetails.Type type,
        EventDetails.Religion religion,
        List<String> names,
        List<EventDetails.Moment> moments,
        EventDetails.Location location,
        List<String> photos) {

    public static PublicEventResponse from(Event event) {
        var d = event.getDetails();
        return new PublicEventResponse(event.getSlug(), d.type(), d.religion(), d.names(), d.moments(), d.location(), d.photos());
    }
}
