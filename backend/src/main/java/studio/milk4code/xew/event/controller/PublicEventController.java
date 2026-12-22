package studio.milk4code.xew.event.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.event.dto.GuestReplyRequest;
import studio.milk4code.xew.event.dto.PublicEventResponse;
import studio.milk4code.xew.event.service.EventService;
import studio.milk4code.xew.event.service.GuestReplyService;

/** Page des invités, ouverte à tous. */
@RestController
@RequestMapping("/api/v1/public/events/{slug}")
class PublicEventController {
    private final EventService events;
    private final GuestReplyService replies;

    PublicEventController(EventService events, GuestReplyService replies) {
        this.events = events;
        this.replies = replies;
    }

    @GetMapping
    PublicEventResponse get(@PathVariable String slug) {
        return PublicEventResponse.from(events.findPublished(slug));
    }

    @PostMapping("/replies")
    @ResponseStatus(HttpStatus.CREATED)
    void reply(@PathVariable String slug, @Valid @RequestBody GuestReplyRequest request) {
        replies.reply(slug, request);
    }
}
