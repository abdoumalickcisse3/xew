package studio.milk4code.xew.event.controller;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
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

/** Back-office. */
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
    List<EventResponse> list() {
        return events.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    EventResponse create(@Valid @RequestBody EventDetails details) {
        return events.create(details);
    }

    @GetMapping("/{id}")
    EventResponse get(@PathVariable UUID id) {
        return events.get(id);
    }

    @PutMapping("/{id}")
    EventResponse update(@PathVariable UUID id, @Valid @RequestBody EventDetails details) {
        return events.update(id, details);
    }

    @PostMapping("/{id}/publish")
    EventResponse publish(@PathVariable UUID id) {
        return events.publish(id);
    }

    @GetMapping("/{id}/replies")
    GuestReplySummary replies(@PathVariable UUID id) {
        return replies.summary(id);
    }
}
