package studio.milk4code.xew.identity.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import studio.milk4code.xew.identity.domain.User;

public record CodeRequest(@NotBlank @Size(max = 30) String phone, @NotNull User.Language language) {}
