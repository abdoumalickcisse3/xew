package studio.milk4code.xew.assistant.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;

/** Une action demandée par l'IA, transmise telle quelle par le téléphone. Rien dedans n'est cru sur parole. */
public record ToolRequest(@NotBlank @Size(max = 40) String name, Map<String, Object> args) {}
