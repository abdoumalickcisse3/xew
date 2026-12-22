package studio.milk4code.xew.event.service;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.api.EventDetails.Memory;
import studio.milk4code.xew.event.domain.EventPhoto;
import studio.milk4code.xew.event.dto.response.EventResponse;
import studio.milk4code.xew.event.dto.response.MemoryPhotoResponse;
import studio.milk4code.xew.event.repository.EventPhotoRepository;
import studio.milk4code.xew.identity.api.CurrentUser;

/** L'album souvenir d'une fête : avant, pendant, après. Les invités le voient sur le site. */
@Service
public class MemoryService {
    /** Le disque du serveur est petit : à peu près 150 Mo par fête, au plus. */
    static final int MAX_PER_EVENT = 200;
    private final EventService events;
    private final EventPhotoRepository photos;
    private final PhotoFiles files;

    MemoryService(EventService events, EventPhotoRepository photos, PhotoFiles files) {
        this.events = events;
        this.photos = photos;
        this.files = files;
    }

    public List<MemoryPhotoResponse> list(CurrentUser user, UUID eventId) {
        events.get(user, eventId);
        return photos.findByEventIdAndMomentIsNotNullOrderByCreatedAtAscIdAsc(eventId).stream().map(MemoryPhotoResponse::from).toList();
    }

    public MemoryPhotoResponse add(CurrentUser user, UUID eventId, Memory moment, byte[] received) {
        checkFormula(user, events.get(user, eventId));
        if (photos.countByEventIdAndMomentIsNotNull(eventId) >= MAX_PER_EVENT) throw BusinessException.invalid("Ton album a déjà " + MAX_PER_EVENT + " photos. Enlève-en une pour en ajouter.");
        var id = UUID.randomUUID();
        var size = files.save(id, received);
        try {
            return MemoryPhotoResponse.from(photos.save(new EventPhoto(id, eventId, size.width(), size.height(), moment)));
        } catch (RuntimeException e) {
            files.delete(id);
            throw e;
        }
    }

    public void remove(CurrentUser user, UUID eventId, UUID photoId) {
        events.get(user, eventId);
        photos.findByIdAndEventIdAndMomentIsNotNull(photoId, eventId).ifPresent(p -> {
            photos.delete(p);
            files.delete(photoId);
        });
    }

    private static void checkFormula(CurrentUser user, EventResponse event) {
        if (event.details().memories().isEmpty()) throw BusinessException.invalid("Les souvenirs ne sont pas dans ta formule. Pour les ajouter, écris à l'équipe Xew");
        if (!user.isAdmin() && event.paidXof() == null) throw new BusinessException(HttpStatus.PAYMENT_REQUIRED, "Les photos viennent après le paiement");
    }
}
