package studio.milk4code.xew.event.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import studio.milk4code.xew.event.domain.Event;
import studio.milk4code.xew.event.domain.EventDetails;

/** Une fête vue par le back-office, avec ce qui manque et le prix en FCFA. */
public record EventResponse(UUID id, String slug, Event.Status status, EventDetails details, List<String> missing, int priceXof, Instant createdAt) {}
