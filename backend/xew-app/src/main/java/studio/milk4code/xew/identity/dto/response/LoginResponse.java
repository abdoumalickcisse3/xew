package studio.milk4code.xew.identity.dto.response;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public record LoginResponse(@NotNull String token, @NotNull Instant expiresAt, @NotNull UserResponse user) {}
