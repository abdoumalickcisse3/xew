package studio.milk4code.xew.event.dto;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import studio.milk4code.xew.event.domain.Event;
import studio.milk4code.xew.event.EventDetails;

/** Une fête avec ce qui manque, son prix en FCFA, le prix accepté par le client et ce qu'il a payé. */
public record EventResponse(@NotNull UUID id, @NotNull String slug, @NotNull Event.Status status, @NotNull EventDetails details, @NotNull List<String> missing, int priceXof, Integer acceptedXof, Integer paidXof, @NotNull Instant createdAt) {}
