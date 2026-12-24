package studio.milk4code.xew.event.controller;

import io.swagger.v3.oas.annotations.Parameter;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.io.IOException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import studio.milk4code.xew.event.dto.request.GuestReplyRequest;
import studio.milk4code.xew.event.dto.response.PublicEventResponse;
import studio.milk4code.xew.event.service.EventService;
import studio.milk4code.xew.event.service.GuestReplyService;
import studio.milk4code.xew.event.service.GuestWordService;
import studio.milk4code.xew.event.service.MemoryService;

/** Page des invités, ouverte à tous. */
@RestController
@RequestMapping("/api/v1/public/events/{slug}")
class PublicEventController {
    private final EventService events;
    private final GuestReplyService replies;
    private final MemoryService memories;
    private final GuestWordService words;

    PublicEventController(EventService events, GuestReplyService replies, MemoryService memories, GuestWordService words) {
        this.events = events;
        this.replies = replies;
        this.memories = memories;
        this.words = words;
    }

    @GetMapping
    PublicEventResponse get(@PathVariable String slug) {
        return events.publicView(slug);
    }

    @PostMapping("/replies")
    @ResponseStatus(HttpStatus.CREATED)
    void reply(@PathVariable String slug, @Valid @RequestBody GuestReplyRequest request) {
        replies.reply(slug, request);
    }

    /** La photo d'un invité, le jour de la fête et la semaine qui suit. */
    @PostMapping(value = "/memories", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    void addMemory(@PathVariable String slug, @RequestParam(required = false) String name, @RequestPart MultipartFile photo) throws IOException {
        memories.addFromGuest(slug, name, photo.getBytes());
    }

    /** Un mot écrit, une voix, ou les deux. */
    @PostMapping(value = "/words", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    void leaveWord(@PathVariable String slug, @RequestParam String name, @RequestParam(required = false) String message, @RequestPart(required = false) MultipartFile voice) throws IOException {
        words.leave(slug, name, message, voice == null ? null : voice.getBytes());
    }

    /** L'album en un fichier. Écrit au fur et à mesure : il ne passe jamais entier dans la mémoire. */
    @GetMapping(value = "/album", produces = "application/zip")
    void album(@PathVariable String slug, @Parameter(hidden = true) HttpServletResponse response) throws IOException {
        var album = memories.album(slug);
        response.setContentType("application/zip");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"album-" + album.slug() + ".zip\"");
        album.content().writeTo(response.getOutputStream());
    }
}
