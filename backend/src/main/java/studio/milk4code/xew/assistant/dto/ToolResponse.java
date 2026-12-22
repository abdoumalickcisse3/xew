package studio.milk4code.xew.assistant.dto;

import jakarta.validation.constraints.NotNull;
import java.util.Map;

/** response retourne à l'IA, state à l'écran. */
public record ToolResponse(@NotNull Map<String, Object> response, @NotNull ConversationState state) {}
