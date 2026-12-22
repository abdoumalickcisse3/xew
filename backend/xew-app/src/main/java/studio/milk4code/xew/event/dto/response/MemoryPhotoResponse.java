package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import studio.milk4code.xew.event.api.EventDetails.Memory;
import studio.milk4code.xew.event.domain.EventPhoto;

/** Une photo souvenir. Elle s'ouvre à /public/photos/{id}, et en petit avec ?small=true. */
public record MemoryPhotoResponse(@NotNull UUID id, @NotNull Memory moment) {
    public static MemoryPhotoResponse from(EventPhoto photo) {
        return new MemoryPhotoResponse(photo.getId(), photo.getMoment());
    }
}
