package studio.milk4code.xew.event.service;

import java.util.Base64;
import java.util.UUID;
import org.springframework.stereotype.Service;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.dto.request.LocationRequest;
import studio.milk4code.xew.event.dto.response.EventResponse;
import studio.milk4code.xew.event.dto.response.MapResponse;
import studio.milk4code.xew.identity.api.CurrentUser;

/** Le lieu exact de la fête. Le lien se lit avant d'écrire : la base n'attend jamais le réseau. */
@Service
public class LocationService {
    private final EventService events;
    private final LocationLinks links;
    private final PlaceMaps maps;

    LocationService(EventService events, LocationLinks links, PlaceMaps maps) {
        this.events = events;
        this.links = links;
        this.maps = maps;
    }

    /** Le point exact s'il est connu, sinon le quartier donné à l'agent. */
    public MapResponse map(CurrentUser user, UUID eventId) {
        var details = events.get(user, eventId).details();
        var picture = details.location() != null ? maps.at(details.location()) : details.mainMoment().map(EventDetails.Moment::place).flatMap(maps::around);
        return new MapResponse(picture.map(p -> "data:image/png;base64," + Base64.getEncoder().encodeToString(p)).orElse(null));
    }

    public EventResponse save(CurrentUser user, UUID eventId, LocationRequest request) {
        events.get(user, eventId);
        var location = request.position();
        if (location == null && request.link() != null) location = links.find(request.link()).orElse(null);
        if (location == null) throw BusinessException.invalid("Je ne trouve pas le lieu dans ce lien. Dans Google Maps, pose un repère sur le lieu, puis partage-le.");
        return events.locate(user, eventId, location);
    }
}
