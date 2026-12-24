package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import studio.milk4code.xew.event.domain.GuestWord;

/** Le mot d'un invité. S'il a une voix, elle s'écoute à /public/words/{id}. */
public record GuestWordResponse(@NotNull UUID id, @NotNull String name, @NotNull String message, @NotNull Boolean voice, @NotNull Boolean approved) {
    public static GuestWordResponse from(GuestWord w) {
        return new GuestWordResponse(w.getId(), w.getGuestName(), w.getMessage(), w.getVoiceType() != null, w.isApproved());
    }
}
