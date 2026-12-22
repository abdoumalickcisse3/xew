package studio.milk4code.xew.event.controller;

import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.event.domain.EventDetails;
import studio.milk4code.xew.event.dto.EventResponse;
import studio.milk4code.xew.event.dto.GuestReplySummary;
import studio.milk4code.xew.event.service.EventService;
import studio.milk4code.xew.event.service.GuestReplyService;
import studio.milk4code.xew.identity.CurrentUser;

/** Les fêtes de la personne connectée. L'équipe Xew les voit toutes. */
@RestController
@RequestMapping("/api/v1/events")
class EventController {
    private final EventService events;
    private final GuestReplyService replies;

    EventController(EventService events, GuestReplyService replies) {
        this.events = events;
        this.replies = replies;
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

    @PostMapping("/{id}/publish")
    EventResponse publish(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return events.publish(user, id);
    }

    @GetMapping("/{id}/replies")
    GuestReplySummary replies(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return replies.summary(user, id);
    }
}
