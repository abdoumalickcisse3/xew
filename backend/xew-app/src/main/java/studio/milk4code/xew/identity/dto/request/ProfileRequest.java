package studio.milk4code.xew.identity.dto.request;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import studio.milk4code.xew.identity.domain.User;

/** Un champ absent ne change pas. */
public record ProfileRequest(@Size(max = 60) @Pattern(regexp = "[\\p{L}\\p{M}][\\p{L}\\p{M}' .-]*", message = "doit être un nom") String displayName, User.Language language) {}
