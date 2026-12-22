package studio.milk4code.xew.identity.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import studio.milk4code.xew.identity.domain.User;

public record UserResponse(@NotNull UUID id, @NotNull String phone, String displayName, @NotNull User.Language language) {
    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getPhone(), u.getDisplayName(), u.getLanguage());
    }
}
