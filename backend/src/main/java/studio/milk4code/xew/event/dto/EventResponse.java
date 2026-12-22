package studio.milk4code.xew.event.dto;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import studio.milk4code.xew.event.domain.Event;
import studio.milk4code.xew.event.domain.EventDetails;

/** Une fête vue par le back-office, avec ce qui manque et le prix en FCFA. */
public record EventResponse(@NotNull UUID id, @NotNull String slug, @NotNull Event.Status status, @NotNull EventDetails details, @NotNull List<String> missing, int priceXof, @NotNull Instant createdAt) {}
