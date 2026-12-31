package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.domain.Event;

/** Seulement ce que les invités voient, jamais le reste de la fiche. */
public record PublicEventResponse(
        @NotNull String slug,
        @NotNull EventDetails.Type type,
        EventDetails.Religion religion,
        /** Vide quand la famille garde encore le prénom du bébé secret. */
        @NotNull List<String> names,
        EventDetails.Baby baby,
        /** Sans l'âge quand la famille préfère le taire. */
        EventDetails.Birthday birthday,
        @NotNull List<EventDetails.Moment> moments,
        EventDetails.Location location,
        EventDetails.Style style,
        @NotNull List<UUID> photos,
        /** L'album souvenir, vide sans la formule « site et souvenirs ». */
        @NotNull List<MemoryPhotoResponse> memories,
        /** Vrai avec la formule « site et souvenirs ». */
        @NotNull Boolean keepsMemories,
        @NotNull List<GuestWordResponse> words,
        @NotNull List<EventDetails.StoryDate> story,
        @NotNull List<EventDetails.Outfit> dress,
        /** Où en est la fête : l'invitation change toute seule le jour venu. */
        @NotNull EventDetails.Memory phase,
        /** Vrai quand les invités peuvent ajouter des photos et des mots. */
        @NotNull Boolean openToGuests,
        /** Faux quand le client n'a pris que des affiches : elles ne doivent alors mener à aucune page. */
        @NotNull Boolean site) {

    public static PublicEventResponse from(Event event, List<UUID> photos, List<MemoryPhotoResponse> memories, List<GuestWordResponse> words, EventDetails.Memory phase, boolean openToGuests) {
        var d = event.getDetails();
        return new PublicEventResponse(event.getSlug(), d.type(), d.religion(), d.hidesName() ? List.of() : d.names(), d.baby(), d.birthday() == null ? null : d.birthday().shown(), d.moments(), d.location(), d.style(), photos, memories, !d.memories().isEmpty(), words,
                d.story(), d.dress(), phase, openToGuests, d.deliverables().contains(EventDetails.Deliverable.SITE));
    }
}
