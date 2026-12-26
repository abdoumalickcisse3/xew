package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

/** La fiche remplie pour le client. `told` est faux si le message WhatsApp n'est pas parti : l'équipe l'écrit alors elle-même. */
public record SheetSentResponse(@NotNull UUID eventId, @NotNull String phone, @NotNull Boolean told) {}
