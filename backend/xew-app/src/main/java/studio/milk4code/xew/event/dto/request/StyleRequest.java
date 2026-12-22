package studio.milk4code.xew.event.dto.request;

import jakarta.validation.constraints.NotNull;
import studio.milk4code.xew.event.api.EventDetails;

public record StyleRequest(@NotNull EventDetails.Style style) {}
