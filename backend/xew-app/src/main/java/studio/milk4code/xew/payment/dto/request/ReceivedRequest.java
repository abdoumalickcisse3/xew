package studio.milk4code.xew.payment.dto.request;

import jakarta.validation.constraints.NotNull;

/** La somme vue sur le compte. Elle doit être le prix accepté : un prix changé entre-temps ne passe pas. */
public record ReceivedRequest(@NotNull Integer amountXof) {}
