package studio.milk4code.xew.identity.dto.response;

import jakarta.validation.constraints.NotNull;
/** Le numéro tel que Xew l'a compris, et le temps avant de pouvoir redemander un code. */
public record CodeResponse(@NotNull String phone, int resendInSeconds) {}
