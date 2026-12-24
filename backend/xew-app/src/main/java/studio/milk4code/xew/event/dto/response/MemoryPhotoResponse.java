package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import studio.milk4code.xew.event.api.EventDetails.Memory;
import studio.milk4code.xew.event.domain.EventPhoto;

/** Une photo souvenir. Elle s'ouvre à /public/photos/{id}, et en petit avec ?small=true. */
public record MemoryPhotoResponse(
        @NotNull UUID id,
        @NotNull Memory moment,
        /** L'invité qui l'a ajoutée. Absent pour une photo du client. */
        String guestName,
        /** Faux tant que le client n'a pas accepté la photo d'un invité : elle ne paraît pas sur le site. */
        @NotNull Boolean approved) {
    public static MemoryPhotoResponse from(EventPhoto photo) {
        return new MemoryPhotoResponse(photo.getId(), photo.getMoment(), photo.getGuestName(), photo.isApproved());
    }
}
