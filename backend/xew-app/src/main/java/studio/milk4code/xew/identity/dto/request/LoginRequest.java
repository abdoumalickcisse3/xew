package studio.milk4code.xew.identity.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import studio.milk4code.xew.identity.domain.User;

public record LoginRequest(@NotBlank @Size(max = 30) String phone, @NotNull @Pattern(regexp = "\\d{4}") String code, @NotNull User.Language language) {}
