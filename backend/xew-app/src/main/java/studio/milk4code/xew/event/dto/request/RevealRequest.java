package studio.milk4code.xew.event.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Le prénom donné à la cérémonie, ou les deux prénoms des jumeaux. */
public record RevealRequest(@NotNull @Size(min = 1, max = 2) List<@NotBlank @Size(max = 60) String> names) {}
