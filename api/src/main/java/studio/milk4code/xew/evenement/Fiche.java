package studio.milk4code.xew.evenement;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/** Tout ce que Xew sait d'une fête. L'agent vocal et le back-office la remplissent, les modèles la lisent. */
public record Fiche(
        Type type,
        Religion religion,
        @Size(max = 2) List<@NotBlank @Size(max = 60) String> noms,
        @Size(max = 40) String role,
        @Size(max = 12) List<@NotNull @Valid Moment> moments,
        Set<@NotNull Livrable> livrables,
        Set<@NotNull Souvenir> souvenirs,
        @Size(max = 20) List<@NotBlank @Size(max = 200) String> details,
        @Valid Position position,
        @Size(max = 40) List<@NotNull @Size(max = 500) @Pattern(regexp = "https://\\S+", message = "doit être une adresse https") String> photos) {

    public enum Type { MARIAGE, BAPTEME, ANNIVERSAIRE, AUTRE }

    public enum Religion { MUSULMAN, CHRETIEN, AUTRE }

    public enum Livrable { VIDEO_ANNONCE, AFFICHE, PDF_INVITES, SITE }

    public enum Souvenir { AVANT, PENDANT, APRES }

    public record Moment(
            @NotBlank @Size(max = 60) String nom,
            boolean principal,
            LocalDate date,
            @JsonFormat(pattern = "HH:mm") LocalTime heure,
            @Size(max = 120) String lieu,
            @Size(max = 200) String repere) {}

    public record Position(
            @DecimalMin("-90") @DecimalMax("90") double lat,
            @DecimalMin("-180") @DecimalMax("180") double lon) {}

    public Fiche {
        noms = noms == null ? List.of() : List.copyOf(noms);
        moments = moments == null ? List.of() : List.copyOf(moments);
        livrables = livrables == null ? Set.of() : Set.copyOf(livrables);
        souvenirs = souvenirs == null ? Set.of() : Set.copyOf(souvenirs);
        details = details == null ? List.of() : List.copyOf(details);
        photos = photos == null ? List.of() : List.copyOf(photos);
    }

    public Optional<Moment> principal() {
        return moments.stream().filter(Moment::principal).findFirst();
    }
}
