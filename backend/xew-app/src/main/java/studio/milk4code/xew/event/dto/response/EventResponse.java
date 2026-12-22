package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.domain.Event;

/** Une fête avec ce qui manque, son prix en FCFA, le prix accepté par le client et ce qu'il a payé. Une photo s'ouvre à /public/photos/{id}. */
public record EventResponse(@NotNull UUID id, @NotNull String slug, @NotNull Event.Status status, @NotNull EventDetails details, @NotNull List<String> missing, int priceXof, Integer acceptedXof, Integer paidXof, @NotNull List<UUID> photos, @NotNull Instant createdAt) {}
