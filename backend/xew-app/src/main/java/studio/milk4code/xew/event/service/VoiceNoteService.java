package studio.milk4code.xew.event.service;

import java.time.Clock;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.domain.VoiceNote;
import studio.milk4code.xew.event.dto.response.SheetSentResponse;
import studio.milk4code.xew.event.dto.response.VoiceNoteResponse;
import studio.milk4code.xew.event.repository.VoiceNoteRepository;
import studio.milk4code.xew.identity.api.Contacts;
import studio.milk4code.xew.notification.api.WhatsAppMessenger;

/** « Je préfère le dire à la voix » : le client raconte, une personne de Xew écoute et remplit la fiche. Aucune IA n'écoute. */
@Service
public class VoiceNoteService {
    /** Trois minutes, même mal compressées. */
    private static final int MAX_BYTES = 5_000_000;
    private static final int MAX_PER_PHONE = 5;
    /** Au-delà, ce sont des robots : personne n'écoute autant de messages en un jour. */
    private static final int MAX_PER_DAY = 200;
    /** Le temps de réécouter si le client corrige quelque chose. */
    private static final Duration KEPT = Duration.ofDays(30);

    private final VoiceNoteRepository notes;
    private final VoiceFiles voices;
    private final EventService events;
    private final Contacts contacts;
    private final WhatsAppMessenger whatsApp;
    private final TransactionTemplate transaction;
    private final Clock clock;
    private final String webUrl;
    private final String teamPhone;

    public record Sound(String type, Resource content) {}

    VoiceNoteService(VoiceNoteRepository notes, VoiceFiles voices, EventService events, Contacts contacts, WhatsAppMessenger whatsApp, TransactionTemplate transaction, Clock clock,
            @Value("${xew.web-url}") String webUrl, @Value("${xew.team-phone}") String teamPhone) {
        this.notes = notes;
        this.voices = voices;
        this.events = events;
        this.contacts = contacts;
        this.whatsApp = whatsApp;
        this.transaction = transaction;
        this.clock = clock;
        this.webUrl = webUrl;
        this.teamPhone = teamPhone;
    }

    public void leave(String phone, byte[] voice) {
        String number = contacts.normalize(phone);
        var now = clock.instant();
        var yesterday = now.minus(Duration.ofDays(1));
        if (notes.countByPhoneAndCreatedAtAfter(number, yesterday) >= MAX_PER_PHONE) throw new BusinessException(HttpStatus.TOO_MANY_REQUESTS, "Nous avons déjà tes messages. On te répond bientôt sur WhatsApp.");
        if (notes.countByCreatedAtAfter(yesterday) >= MAX_PER_DAY) throw new BusinessException(HttpStatus.TOO_MANY_REQUESTS, "Nous avons reçu beaucoup de messages aujourd'hui. Réessaie demain, ou remplis le formulaire.");
        var id = UUID.randomUUID();
        String type = voices.save(id, voice, MAX_BYTES);
        try {
            notes.save(new VoiceNote(id, number, type, now));
        } catch (RuntimeException e) {
            voices.delete(id);
            throw e;
        }
        if (!teamPhone.isBlank()) whatsApp.sendNow(teamPhone, "Xew : un message vocal de %s à écouter.\n%s/commandes".formatted(number, webUrl));
    }

    public List<VoiceNoteResponse> waiting() {
        return notes.findTop100ByHandledAtIsNullOrderByCreatedAtDesc().stream().map(VoiceNoteResponse::from).toList();
    }

    public VoiceNoteResponse get(UUID id) {
        return VoiceNoteResponse.from(find(id));
    }

    public Sound listen(UUID id) {
        return new Sound(find(id).getVoiceType(), voices.read(id));
    }

    /** La fiche appartient au client : il la relit, choisit, puis paie lui-même. */
    public SheetSentResponse fill(UUID id, EventDetails details) {
        var sent = transaction.execute(_ -> {
            var note = notes.lock(id).orElseThrow(VoiceNoteService::unknown);
            if (note.isHandled()) throw new BusinessException(HttpStatus.CONFLICT, "La fiche de ce message est déjà envoyée");
            UUID event = events.createFor(contacts.accountOf(note.getPhone()), details);
            note.becomes(event, clock.instant());
            return new SheetSentResponse(event, note.getPhone(), false);
        });
        boolean told = whatsApp.sendNow(sent.phone(), "Xew : ta fiche est prête. Relis-la, choisis ton modèle, puis paie ici :\n%s/creer?fete=%s".formatted(webUrl, sent.eventId()));
        return new SheetSentResponse(sent.eventId(), sent.phone(), told);
    }

    public void remove(UUID id) {
        notes.findById(id).ifPresent(this::erase);
    }

    @Scheduled(cron = "0 40 3 * * *", zone = "Africa/Dakar")
    void forgetOldVoices() {
        notes.findByHandledAtBefore(clock.instant().minus(KEPT)).forEach(this::erase);
    }

    private void erase(VoiceNote note) {
        notes.delete(note);
        voices.delete(note.getId());
    }

    private VoiceNote find(UUID id) {
        return notes.findById(id).orElseThrow(VoiceNoteService::unknown);
    }

    private static BusinessException unknown() {
        return BusinessException.notFound("Message introuvable");
    }
}
