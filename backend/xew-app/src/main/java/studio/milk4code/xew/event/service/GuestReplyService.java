package studio.milk4code.xew.event.service;

import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.domain.GuestReply;
import studio.milk4code.xew.event.dto.request.GuestReplyRequest;
import studio.milk4code.xew.event.dto.response.GuestReplySummary;
import studio.milk4code.xew.event.repository.GuestReplyRepository;
import studio.milk4code.xew.identity.api.CurrentUser;

@Service
@Transactional
public class GuestReplyService {
    /** Au-delà, ce sont des robots. */
    private static final int MAX_REPLIES = 3000;

    private final EventService events;
    private final GuestReplyRepository replies;

    GuestReplyService(EventService events, GuestReplyRepository replies) {
        this.events = events;
        this.replies = replies;
    }

    public void reply(String slug, GuestReplyRequest r) {
        UUID eventId = events.findPublished(slug).getId();
        if (replies.countByEventId(eventId) >= MAX_REPLIES) throw new BusinessException(HttpStatus.TOO_MANY_REQUESTS, "Trop de réponses");
        replies.save(new GuestReply(eventId, r.name().strip(), r.attending(), r.partySize(), r.message() == null ? "" : r.message().strip(), r.children() == null ? 0 : r.children(), r.allergies() == null ? "" : r.allergies().strip()));
    }

    @Transactional(readOnly = true)
    public GuestReplySummary summary(CurrentUser user, UUID eventId) {
        return GuestReplySummary.from(replies.findByEventIdOrderByCreatedAtDesc(events.get(user, eventId).id()));
    }
}
