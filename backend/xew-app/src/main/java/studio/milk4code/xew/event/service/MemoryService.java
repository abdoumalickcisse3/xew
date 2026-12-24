package studio.milk4code.xew.event.service;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.NoSuchFileException;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.BiFunction;
import java.util.zip.Deflater;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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
    private static final Map<Memory, String> NAMES = Map.of(Memory.BEFORE, "avant", Memory.DURING, "pendant", Memory.AFTER, "apres");
    private final EventService events;
    private final EventPhotoRepository photos;
    private final PhotoFiles files;

    public record Album(String slug, Content content) {}

    @FunctionalInterface
    public interface Content {
        void writeTo(OutputStream out) throws IOException;
    }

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
        return MemoryPhotoResponse.from(keep(received, (id, size) -> new EventPhoto(id, eventId, size.width(), size.height(), moment)));
    }

    /** La photo d'un invité. Le client l'accepte ou l'enlève avant que les autres la voient. */
    public void addFromGuest(String slug, String name, byte[] received) {
        UUID eventId = events.openToGuests(slug).getId();
        if (photos.countByEventIdAndMomentIsNotNull(eventId) >= MAX_PER_EVENT) throw BusinessException.invalid("L'album est plein. Merci d'y avoir pensé !");
        String who = GuestNames.clean(name);
        keep(received, (id, size) -> EventPhoto.fromGuest(id, eventId, size.width(), size.height(), who));
    }

    @Transactional
    public void approve(CurrentUser user, UUID eventId, UUID photoId) {
        events.get(user, eventId);
        photos.findByIdAndEventIdAndMomentIsNotNull(photoId, eventId).orElseThrow(() -> BusinessException.notFound("Photo introuvable")).approve();
    }

    /** Tout l'album dans un seul fichier, rangé dans l'ordre : avant, pendant, après. */
    public Album album(String slug) {
        var event = events.findPublished(slug);
        var shown = photos.findByEventIdAndMomentIsNotNullAndApprovedTrueOrderByCreatedAtAscIdAsc(event.getId());
        if (shown.isEmpty()) throw BusinessException.notFound("Album introuvable");
        return new Album(event.getSlug(), out -> {
            // Les photos sont déjà compressées : le faire encore prendrait du temps pour rien.
            var zip = new ZipOutputStream(out);
            zip.setLevel(Deflater.NO_COMPRESSION);
            for (var moment : Memory.values()) {
                int n = 0;
                for (var p : shown) if (p.getMoment() == moment) {
                    zip.putNextEntry(new ZipEntry("%d-%s-%03d.jpg".formatted(moment.ordinal() + 1, NAMES.get(moment), ++n)));
                    try (var photo = files.read(p.getId(), false).getInputStream()) {
                        photo.transferTo(zip);
                    } catch (FileNotFoundException | NoSuchFileException e) {
                        // Une photo enlevée pendant le téléchargement ne doit pas perdre les autres.
                    }
                    zip.closeEntry();
                }
            }
            zip.finish();
        });
    }

    private EventPhoto keep(byte[] received, BiFunction<UUID, PhotoFiles.Size, EventPhoto> photo) {
        var id = UUID.randomUUID();
        var size = files.save(id, received);
        try {
            return photos.save(photo.apply(id, size));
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
