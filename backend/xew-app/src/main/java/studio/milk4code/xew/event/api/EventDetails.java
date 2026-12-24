package studio.milk4code.xew.event.api;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/** La fiche : tout ce que Xew sait d'une fête. L'agent vocal et le back-office la remplissent, les modèles la lisent. */
public record EventDetails(
        Type type,
        Religion religion,
        @Size(max = 2) List<@NotBlank @Size(max = 60) String> names,
        @Size(max = 40) String customerRole,
        @Size(max = 12) List<@NotNull @Valid Moment> moments,
        Set<@NotNull Deliverable> deliverables,
        Set<@NotNull Memory> memories,
        @Size(max = 20) List<@NotBlank @Size(max = 200) String> wishes,
        @Valid Location location,
        Style style) {

    public enum Type { WEDDING, BAPTISM, BIRTHDAY, OTHER }

    public enum Religion { MUSLIM, CHRISTIAN, OTHER }

    public enum Deliverable { VIDEO, POSTER, GUEST_PDF, SITE }

    /** Souvenirs gardés sur le site : avant, pendant, après. */
    public enum Memory { BEFORE, DURING, AFTER }

    /** Les modèles de l'écran « Style ». Leurs couleurs sont dans shared/styles.json. */
    public enum Style { BISMILLAH_OR, TERANGA_VERT, NUIT_DOREE, ALLIANCE_ROSE, CORNICHE_BLEUE, STUDIO_BLANC, PORTES_BORDEAUX, ENVELOPPE_LUMIERE, NOEUD_EMERAUDE, PORTAIL_BOUGAINVILLIERS, COFFRET_NACRE, NUIT_LANTERNES, MOUCHARABIEH, MANUSCRIT_ENLUMINE }

    public record Moment(
            @NotBlank @Size(max = 60) String name,
            boolean main,
            LocalDate date,
            @JsonFormat(pattern = "HH:mm") LocalTime time,
            @Size(max = 120) String place,
            @Size(max = 200) String landmark) {}

    public record Location(
            @DecimalMin("-90") @DecimalMax("90") double lat,
            @DecimalMin("-180") @DecimalMax("180") double lon) {}

    public EventDetails {
        names = names == null ? List.of() : List.copyOf(names);
        moments = moments == null ? List.of() : List.copyOf(moments);
        deliverables = deliverables == null ? Set.of() : Set.copyOf(deliverables);
        memories = memories == null ? Set.of() : Set.copyOf(memories);
        wishes = wishes == null ? List.of() : List.copyOf(wishes);
    }

    public EventDetails at(Location location) {
        return new EventDetails(type, religion, names, customerRole, moments, deliverables, memories, wishes, location, style);
    }

    public EventDetails in(Style style) {
        return new EventDetails(type, religion, names, customerRole, moments, deliverables, memories, wishes, location, style);
    }

    public Optional<Moment> mainMoment() {
        return moments.stream().filter(Moment::main).findFirst();
    }
}
