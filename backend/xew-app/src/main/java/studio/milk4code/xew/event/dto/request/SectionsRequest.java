package studio.milk4code.xew.event.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import studio.milk4code.xew.event.api.EventDetails.Outfit;
import studio.milk4code.xew.event.api.EventDetails.StoryDate;

/** « Notre histoire » et « Tenue conseillée ». Une liste vide retire la section du site. */
public record SectionsRequest(@NotNull @Size(max = 5) List<@NotNull @Valid StoryDate> story, @NotNull @Size(max = 2) List<@NotNull @Valid Outfit> dress) {}
