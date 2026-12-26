package studio.milk4code.xew.event.service;

import java.util.List;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.event.domain.GuestWord;
import studio.milk4code.xew.event.dto.response.GuestWordResponse;
import studio.milk4code.xew.event.repository.GuestWordRepository;

/** Les mots des invités pour les mariés, écrits ou à la voix. */
@Service
public class GuestWordService {
    private static final int MAX_PER_EVENT = 200;
    private static final int MAX_LETTERS = 280;
    private final EventService events;
    private final GuestWordRepository words;
    private final VoiceFiles voices;

    public record Voice(String type, Resource sound) {}

    GuestWordService(EventService events, GuestWordRepository words, VoiceFiles voices) {
        this.events = events;
        this.words = words;
        this.voices = voices;
    }

    public void leave(String slug, String name, String message, byte[] voice) {
        UUID eventId = events.openToGuests(slug).getId();
        String who = GuestNames.clean(name), text = message == null ? "" : message.strip();
        if (who == null) throw BusinessException.invalid("Écrivez votre prénom, puis réessayez.");
        if (text.isEmpty() && voice == null) throw BusinessException.invalid("Écrivez un mot ou enregistrez votre voix.");
        if (text.length() > MAX_LETTERS) throw BusinessException.invalid("Votre mot est trop long.");
        if (words.countByEventId(eventId) >= MAX_PER_EVENT) throw new BusinessException(HttpStatus.TOO_MANY_REQUESTS, "Les mariés ont déjà reçu beaucoup de mots.");
        var id = UUID.randomUUID();
        String type = voice == null ? null : voices.save(id, voice, VoiceFiles.ONE_MINUTE);
        try {
            words.save(new GuestWord(id, eventId, who, text, type));
        } catch (RuntimeException e) {
            voices.delete(id);
            throw e;
        }
    }

    public List<GuestWordResponse> list(CurrentUser user, UUID eventId) {
        events.get(user, eventId);
        return words.findByEventIdOrderByCreatedAtAscIdAsc(eventId).stream().map(GuestWordResponse::from).toList();
    }

    @Transactional
    public void approve(CurrentUser user, UUID eventId, UUID wordId) {
        events.get(user, eventId);
        words.findByIdAndEventId(wordId, eventId).orElseThrow(() -> BusinessException.notFound("Mot introuvable")).approve();
    }

    public void remove(CurrentUser user, UUID eventId, UUID wordId) {
        events.get(user, eventId);
        words.findByIdAndEventId(wordId, eventId).ifPresent(w -> {
            words.delete(w);
            voices.delete(wordId);
        });
    }

    public Voice listen(UUID wordId) {
        var word = words.findById(wordId).filter(w -> w.getVoiceType() != null).orElseThrow(() -> BusinessException.notFound("Mot introuvable"));
        return new Voice(word.getVoiceType(), voices.read(wordId));
    }
}
