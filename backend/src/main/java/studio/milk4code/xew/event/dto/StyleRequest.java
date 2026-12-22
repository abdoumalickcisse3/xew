package studio.milk4code.xew.event.dto;

import jakarta.validation.constraints.NotNull;
import studio.milk4code.xew.event.EventDetails;

public record StyleRequest(@NotNull EventDetails.Style style) {}
