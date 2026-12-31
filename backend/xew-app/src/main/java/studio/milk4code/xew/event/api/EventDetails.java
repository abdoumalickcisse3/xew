package studio.milk4code.xew.event.api;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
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
        Style style,
        @Size(max = 5) List<@NotNull @Valid StoryDate> story,
        @Size(max = 2) List<@NotNull @Valid Outfit> dress,
        @Valid Baby baby,
        @Valid Birthday birthday,
        /** Le client accepte que Xew garde la religion de la cérémonie : la loi 2008-12 demande un accord écrit. */
        Boolean religionConsent) {

    public enum Type { WEDDING, BAPTISM, BIRTHDAY, OTHER }

    public enum Religion { MUSLIM, CHRISTIAN, OTHER }

    public enum Deliverable { VIDEO, POSTER, GUEST_PDF, SITE }

    /** Souvenirs gardés sur le site : avant, pendant, après. */
    public enum Memory { BEFORE, DURING, AFTER }

    /** Les modèles de l'écran « Style » : ceux du mariage, du baptême, puis de l'anniversaire. Leurs couleurs sont dans shared/styles.json. */
    public enum Style { BISMILLAH_OR, TERANGA_VERT, NUIT_DOREE, ALLIANCE_ROSE, CORNICHE_BLEUE, STUDIO_BLANC, PORTES_BORDEAUX, ENVELOPPE_LUMIERE, NOEUD_EMERAUDE, PORTAIL_BOUGAINVILLIERS, COFFRET_NACRE, NUIT_LANTERNES, MOUCHARABIEH, MANUSCRIT_ENLUMINE, TROUSSEAU_BRODE, MAINS_FAMILLE, LETTRE_DENTELLE, GRAND_NOEUD, NUAGES_RELIEF, PORTRAIT_FLEURI, BRODERIE_BAZIN, GATEAU_BOUGIES, MAILLOT_NUMERO, ROBE_TULLE, UNE_JOURNAL, PHOTOS_VIE }

    public record Moment(
            @NotBlank @Size(max = 60) String name,
            boolean main,
            LocalDate date,
            @JsonFormat(pattern = "HH:mm") LocalTime time,
            @Size(max = 120) String place,
            @Size(max = 200) String landmark) {}

    /** Une date de « Notre histoire » : la rencontre, la demande, les fiançailles... `when` est libre, comme « 2023 ». */
    public record StoryDate(
            @NotBlank @Size(max = 16) String when,
            @NotBlank @Size(max = 40) String title,
            @Size(max = 160) String text) {}

    /** Une tenue conseillée, avec les couleurs à porter : « Le soir », « Bordeaux et or ». */
    public record Outfit(
            @NotBlank @Size(max = 30) String name,
            @NotBlank @Size(max = 60) String text,
            @NotNull @Size(min = 1, max = 4) List<@NotNull @Pattern(regexp = "#[0-9a-f]{6}") String> colors) {
        public Outfit {
            colors = colors == null ? null : List.copyOf(colors);
        }
    }

    /**
     * Ce qu'une fiche de baptême dit en plus. Les prénoms du bébé, ou des jumeaux, restent dans `names`.
     * `sponsors` : l'homonyme chez les musulmans, le parrain et la marraine chez les chrétiens.
     * `secret` : le prénom n'est pas encore donné, ou la famille ne veut pas l'annoncer avant la cérémonie.
     */
    public record Baby(
            @NotNull Gender gender,
            @Size(max = 2) List<@NotBlank @Size(max = 60) String> parents,
            @Size(max = 2) List<@NotBlank @Size(max = 60) String> sponsors,
            boolean secret) {
        public Baby {
            parents = parents == null ? List.of() : List.copyOf(parents);
            sponsors = sponsors == null ? List.of() : List.copyOf(sponsors);
        }
    }

    public enum Gender { GIRL, BOY, TWINS }

    /**
     * Ce qu'une fiche d'anniversaire dit en plus. Le prénom fêté, ou les deux des jumeaux, restent dans `names`.
     * `hideAge` : l'âge sert à préparer la fiche, mais les invités ne le reçoivent pas.
     * `child` : une fête d'enfants. L'invitation parle aux parents : `pickup` est l'heure pour venir les chercher.
     * `hiddenAt` : pour une surprise, l'heure où tout le monde doit être caché.
     */
    public record Birthday(
            @Min(1) @Max(120) Integer age,
            boolean hideAge,
            boolean child,
            @NotNull Host host,
            @Size(max = 2) List<@NotBlank @Size(max = 60) String> hosts,
            @JsonFormat(pattern = "HH:mm") LocalTime hiddenAt,
            @JsonFormat(pattern = "HH:mm") LocalTime pickup,
            boolean parentsStay,
            boolean allergies,
            @Size(max = 160) String word) {
        public Birthday {
            hosts = hosts == null ? List.of() : List.copyOf(hosts);
        }

        /** Ce que les invités reçoivent : un âge caché n'y est pas. */
        public Birthday shown() {
            return hideAge ? new Birthday(null, true, child, host, hosts, hiddenAt, pickup, parentsStay, allergies, word) : this;
        }
    }

    /** Qui invite : la personne fêtée, ses parents, ou ses proches qui lui préparent une surprise. */
    public enum Host { SELF, PARENTS, SURPRISE }

    public record Location(
            @DecimalMin("-90") @DecimalMax("90") double lat,
            @DecimalMin("-180") @DecimalMax("180") double lon) {}

    public EventDetails {
        names = names == null ? List.of() : List.copyOf(names);
        moments = moments == null ? List.of() : List.copyOf(moments);
        deliverables = deliverables == null ? Set.of() : Set.copyOf(deliverables);
        memories = memories == null ? Set.of() : Set.copyOf(memories);
        wishes = wishes == null ? List.of() : List.copyOf(wishes);
        story = story == null ? List.of() : List.copyOf(story);
        dress = dress == null ? List.of() : List.copyOf(dress);
    }

    public EventDetails at(Location location) {
        return new EventDetails(type, religion, names, customerRole, moments, deliverables, memories, wishes, location, style, story, dress, baby, birthday, religionConsent);
    }

    public EventDetails in(Style style) {
        return new EventDetails(type, religion, names, customerRole, moments, deliverables, memories, wishes, location, style, story, dress, baby, birthday, religionConsent);
    }

    public EventDetails telling(List<StoryDate> story, List<Outfit> dress) {
        return new EventDetails(type, religion, names, customerRole, moments, deliverables, memories, wishes, location, style, story, dress, baby, birthday, religionConsent);
    }

    /** La cérémonie a eu lieu : le prénom n'est plus un secret. */
    public EventDetails naming(List<String> names) {
        return new EventDetails(type, religion, names, customerRole, moments, deliverables, memories, wishes, location, style, story, dress, new Baby(baby.gender(), baby.parents(), baby.sponsors(), false), birthday, religionConsent);
    }

    /** Une cérémonie civile ne dit rien de la religion : elle ne demande pas d'accord. */
    public boolean lacksReligionConsent() {
        return (religion == Religion.MUSLIM || religion == Religion.CHRISTIAN) && !Boolean.TRUE.equals(religionConsent);
    }

    public boolean hidesName() {
        return baby != null && baby.secret();
    }

    public Optional<Moment> mainMoment() {
        return moments.stream().filter(Moment::main).findFirst();
    }
}
