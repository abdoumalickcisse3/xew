package studio.milk4code.xew.event.dto.request;

import jakarta.validation.constraints.NotNull;

/** Le prix que la personne a vu au moment de dire oui. */
public record PriceRequest(@NotNull Integer priceXof) {}
