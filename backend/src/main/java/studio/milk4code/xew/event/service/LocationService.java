package studio.milk4code.xew.event.service;

import java.util.UUID;
import org.springframework.stereotype.Service;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.dto.EventResponse;
import studio.milk4code.xew.event.dto.LocationRequest;
import studio.milk4code.xew.identity.CurrentUser;

/** Le lieu exact de la fête. Le lien se lit avant d'écrire : la base n'attend jamais le réseau. */
@Service
public class LocationService {
    private final EventService events;
    private final LocationLinks links;

    LocationService(EventService events, LocationLinks links) {
        this.events = events;
        this.links = links;
    }

    public EventResponse save(CurrentUser user, UUID eventId, LocationRequest request) {
        events.get(user, eventId);
        var location = request.position();
        if (location == null && request.link() != null) location = links.find(request.link()).orElse(null);
        if (location == null) throw BusinessException.invalid("Je ne trouve pas le lieu dans ce lien. Dans Google Maps, pose un repère sur le lieu, puis partage-le.");
        return events.locate(user, eventId, location);
    }
}
