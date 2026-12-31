package studio.milk4code.xew.event.service;

import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import studio.milk4code.xew.audit.api.AuditLog;
import studio.milk4code.xew.event.api.EventErasing;
import studio.milk4code.xew.event.domain.EventPhoto;
import studio.milk4code.xew.event.domain.GuestWord;
import studio.milk4code.xew.event.domain.VoiceNote;
import studio.milk4code.xew.event.repository.EventPhotoRepository;
import studio.milk4code.xew.event.repository.EventRepository;
import studio.milk4code.xew.event.repository.GuestWordRepository;
import studio.milk4code.xew.event.repository.VoiceNoteRepository;
import studio.milk4code.xew.identity.api.CurrentUser;

/** Efface une fête pour de bon : la fiche, le site, les réponses, les mots, les photos et les voix. */
@Service
public class EventEraser {
    private static final Logger LOG = LoggerFactory.getLogger(EventEraser.class);
    private final EventService service;
    private final EventRepository events;
    private final EventPhotoRepository photos;
    private final GuestWordRepository words;
    private final VoiceNoteRepository notes;
    private final PhotoFiles photoFiles;
    private final VoiceFiles voiceFiles;
    private final ApplicationEventPublisher others;
    private final AuditLog audit;
    private final TransactionTemplate transaction;

    /** Les fichiers à enlever du disque. */
    private record Leftovers(List<UUID> photos, List<UUID> voices) {}

    EventEraser(EventService service, EventRepository events, EventPhotoRepository photos, GuestWordRepository words, VoiceNoteRepository notes, PhotoFiles photoFiles, VoiceFiles voiceFiles,
            ApplicationEventPublisher others, AuditLog audit, TransactionTemplate transaction) {
        this.service = service;
        this.events = events;
        this.photos = photos;
        this.words = words;
        this.notes = notes;
        this.photoFiles = photoFiles;
        this.voiceFiles = voiceFiles;
        this.others = others;
        this.audit = audit;
        this.transaction = transaction;
    }

    /** La base d'abord : ce qui n'y est plus n'est plus jamais servi, même si un fichier résiste. */
    public void erase(CurrentUser user, UUID id) {
        var files = transaction.execute(_ -> {
            service.get(user, id);
            others.publishEvent(new EventErasing(id));
            var told = notes.findByEventId(id);
            var spoken = words.findByEventIdOrderByCreatedAtAscIdAsc(id).stream().filter(w -> w.getVoiceType() != null).map(GuestWord::getId);
            var leftovers = new Leftovers(photos.findByEventId(id).stream().map(EventPhoto::getId).toList(),
                    Stream.concat(spoken, told.stream().map(VoiceNote::getId)).toList());
            notes.deleteAll(told);
            // La base enlève elle-même les photos, les réponses et les mots.
            events.eraseById(id);
            audit.record(user.auditName(), "EVENT_ERASED", id);
            return leftovers;
        });
        files.photos().forEach(photo -> quietly(photo, photoFiles::delete));
        files.voices().forEach(voice -> quietly(voice, voiceFiles::delete));
    }

    private static void quietly(UUID file, Consumer<UUID> delete) {
        try {
            delete.accept(file);
        } catch (RuntimeException e) {
            LOG.error("Fichier à effacer à la main : {}", file, e);
        }
    }
}
