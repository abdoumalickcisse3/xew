package studio.milk4code.xew.payment.dto.response;

import jakarta.validation.constraints.NotNull;

/** De quoi ouvrir la page de paiement du site : /payer/{token}. */
public record PaymentLinkResponse(@NotNull String token) {}
