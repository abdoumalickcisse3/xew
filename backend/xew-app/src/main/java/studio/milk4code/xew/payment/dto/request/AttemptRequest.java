package studio.milk4code.xew.payment.dto.request;

import jakarta.validation.constraints.NotNull;
import studio.milk4code.xew.payment.domain.PaymentMethod;

/** Seulement le choix de l'opérateur : le montant ne vient jamais du navigateur. */
public record AttemptRequest(@NotNull PaymentMethod method) {}
