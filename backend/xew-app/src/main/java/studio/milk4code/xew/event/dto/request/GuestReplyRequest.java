package studio.milk4code.xew.event.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GuestReplyRequest(@NotBlank @Size(max = 80) String name, @NotNull Boolean attending, @Min(1) @Max(10) int partySize, @Size(max = 500) String message,
        /** À la fête d'un enfant : combien d'enfants parmi les personnes, et leurs allergies. */
        @Min(0) @Max(10) Integer children, @Size(max = 200) String allergies) {}
