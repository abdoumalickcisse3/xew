package studio.milk4code.xew.event.service;

import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.domain.EventPhoto;
import studio.milk4code.xew.event.dto.response.EventResponse;
import studio.milk4code.xew.event.repository.EventPhotoRepository;
import studio.milk4code.xew.identity.api.CurrentUser;

/** Les photos de l'invitation, données par le client après le paiement. */
@Service
public class PhotoService {
    static final int MAX_PER_EVENT = 40;
    private final EventService events;
    private final EventPhotoRepository photos;
    private final PhotoFiles files;

    PhotoService(EventService events, EventPhotoRepository photos, PhotoFiles files) {
        this.events = events;
        this.photos = photos;
        this.files = files;
    }

    public EventResponse add(CurrentUser user, UUID eventId, byte[] received) {
        var event = events.get(user, eventId);
        if (!user.isAdmin() && event.paidXof() == null) throw new BusinessException(HttpStatus.PAYMENT_REQUIRED, "Les photos viennent après le paiement");
        if (photos.countByEventIdAndMomentIsNull(eventId) >= MAX_PER_EVENT) throw BusinessException.invalid("Tu as déjà " + MAX_PER_EVENT + " photos. Enlève-en une pour en ajouter.");
        var id = UUID.randomUUID();
        var size = files.save(id, received);
        try {
            photos.save(new EventPhoto(id, eventId, size.width(), size.height(), null));
        } catch (RuntimeException e) {
            files.delete(id);
            throw e;
        }
        return events.get(user, eventId);
    }

    /** La ligne part d'abord : une photo effacée n'est plus jamais servie, même si le fichier résiste. */
    public EventResponse remove(CurrentUser user, UUID eventId, UUID photoId) {
        events.get(user, eventId);
        photos.findByIdAndEventIdAndMomentIsNull(photoId, eventId).ifPresent(p -> {
            photos.delete(p);
            files.delete(photoId);
        });
        return events.get(user, eventId);
    }

    public Resource read(UUID photoId, boolean small) {
        if (!photos.existsById(photoId)) throw BusinessException.notFound("Photo introuvable");
        return files.read(photoId, small);
    }
}
