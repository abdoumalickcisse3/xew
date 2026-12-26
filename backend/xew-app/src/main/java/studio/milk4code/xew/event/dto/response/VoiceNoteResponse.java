package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.UUID;
import studio.milk4code.xew.event.domain.VoiceNote;

public record VoiceNoteResponse(@NotNull UUID id, @NotNull String phone, @NotNull Instant createdAt) {
    public static VoiceNoteResponse from(VoiceNote n) {
        return new VoiceNoteResponse(n.getId(), n.getPhone(), n.getCreatedAt());
    }
}
