package studio.milk4code.xew.event.controller;

import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.dto.request.LocationRequest;
import studio.milk4code.xew.event.dto.request.PriceRequest;
import studio.milk4code.xew.event.dto.request.RevealRequest;
import studio.milk4code.xew.event.dto.request.SectionsRequest;
import studio.milk4code.xew.event.dto.request.StyleRequest;
import studio.milk4code.xew.event.dto.response.EventResponse;
import studio.milk4code.xew.event.dto.response.GuestReplySummary;
import studio.milk4code.xew.event.dto.response.GuestWordResponse;
import studio.milk4code.xew.event.dto.response.MapResponse;
import studio.milk4code.xew.event.dto.response.MemoryPhotoResponse;
import studio.milk4code.xew.event.dto.response.PreviewResponse;
import studio.milk4code.xew.event.service.EventEraser;
import studio.milk4code.xew.event.service.EventService;
import studio.milk4code.xew.event.service.GuestReplyService;
import studio.milk4code.xew.event.service.GuestWordService;
import studio.milk4code.xew.event.service.LocationService;
import studio.milk4code.xew.event.service.MemoryService;
import studio.milk4code.xew.event.service.PhotoService;
import studio.milk4code.xew.event.service.PreviewService;
import studio.milk4code.xew.identity.api.CurrentUser;

/** Les fêtes de la personne connectée. L'équipe Xew les voit toutes. */
@RestController
@RequestMapping("/api/v1/events")
class EventController {
    private final EventService events;
    private final GuestReplyService replies;
    private final LocationService locations;
    private final PhotoService photos;
    private final PreviewService previews;
    private final MemoryService memories;
    private final GuestWordService words;
    private final EventEraser eraser;

    EventController(EventService events, GuestReplyService replies, LocationService locations, PhotoService photos, PreviewService previews, MemoryService memories, GuestWordService words, EventEraser eraser) {
        this.events = events;
        this.replies = replies;
        this.locations = locations;
        this.photos = photos;
        this.previews = previews;
        this.memories = memories;
        this.words = words;
        this.eraser = eraser;
    }

    @GetMapping
    List<EventResponse> list(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user) {
        return events.list(user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    EventResponse create(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @Valid @RequestBody EventDetails details) {
        return events.create(user, details);
    }

    @GetMapping("/{id}")
    EventResponse get(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return events.get(user, id);
    }

    @PutMapping("/{id}")
    EventResponse update(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @Valid @RequestBody EventDetails details) {
        return events.update(user, id, details);
    }

    /** Le client efface sa fête et tout ce qu'elle contient. Rien ne la ramène. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void erase(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        eraser.erase(user, id);
    }

    /** La carte du lieu, en image. `picture` est absent tant que Geoapify n'est pas branché ou ne trouve pas le lieu. */
    @GetMapping("/{id}/map")
    MapResponse map(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return locations.map(user, id);
    }

    @PutMapping("/{id}/location")
    EventResponse locate(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @Valid @RequestBody LocationRequest request) {
        return locations.save(user, id, request);
    }

    @PutMapping("/{id}/style")
    EventResponse dress(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @Valid @RequestBody StyleRequest request) {
        return events.dress(user, id, request.style());
    }

    /** « Notre histoire » et « Tenue conseillée », deux sections que le client remplit s'il veut. */
    @PutMapping("/{id}/sections")
    EventResponse tell(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @Valid @RequestBody SectionsRequest request) {
        return events.tell(user, id, request);
    }

    /** Le bébé a reçu son prénom : il se dévoile sur l'invitation. */
    @PostMapping("/{id}/reveal")
    EventResponse reveal(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @Valid @RequestBody RevealRequest request) {
        return events.reveal(user, id, request.names());
    }

    @GetMapping("/{id}/preview")
    PreviewResponse preview(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return previews.of(user, id);
    }

    /** Une photo par envoi, en JPEG ou PNG, déjà réduite et remise droite par l'application. */
    @PostMapping(value = "/{id}/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    EventResponse addPhoto(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @RequestPart MultipartFile photo) throws IOException {
        return photos.add(user, id, photo.getBytes());
    }

    @DeleteMapping("/{id}/photos/{photoId}")
    EventResponse removePhoto(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @PathVariable UUID photoId) {
        return photos.remove(user, id, photoId);
    }

    @GetMapping("/{id}/memories")
    List<MemoryPhotoResponse> memories(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return memories.list(user, id);
    }

    /** Une photo souvenir par envoi, comme pour l'invitation. Elle paraît aussitôt sur le site. */
    @PostMapping(value = "/{id}/memories", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    MemoryPhotoResponse addMemory(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @RequestParam EventDetails.Memory moment, @RequestPart MultipartFile photo) throws IOException {
        return memories.add(user, id, moment, photo.getBytes());
    }

    @DeleteMapping("/{id}/memories/{photoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removeMemory(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @PathVariable UUID photoId) {
        memories.remove(user, id, photoId);
    }

    /** Le client accepte la photo d'un invité : elle paraît sur le site. */
    @PutMapping("/{id}/memories/{photoId}/approval")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void approveMemory(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @PathVariable UUID photoId) {
        memories.approve(user, id, photoId);
    }

    @GetMapping("/{id}/words")
    List<GuestWordResponse> words(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return words.list(user, id);
    }

    @PutMapping("/{id}/words/{wordId}/approval")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void approveWord(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @PathVariable UUID wordId) {
        words.approve(user, id, wordId);
    }

    @DeleteMapping("/{id}/words/{wordId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removeWord(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @PathVariable UUID wordId) {
        words.remove(user, id, wordId);
    }

    /** Le client accepte le prix qu'il vient de lire. */
    @PostMapping("/{id}/price")
    EventResponse agree(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @Valid @RequestBody PriceRequest request) {
        return events.agree(user, id, request.priceXof());
    }

    @PostMapping("/{id}/publish")
    EventResponse publish(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return events.publish(user, id);
    }

    @GetMapping("/{id}/replies")
    GuestReplySummary replies(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return replies.summary(user, id);
    }
}
