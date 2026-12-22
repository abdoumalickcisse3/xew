package studio.milk4code.xew.event.dto.response;

import java.time.Instant;
import java.util.List;
import studio.milk4code.xew.event.domain.GuestReply;

public record GuestReplySummary(long total, long attending, int people, List<Item> replies) {
    public record Item(String name, boolean attending, int partySize, String message, Instant createdAt) {}

    public static GuestReplySummary from(List<GuestReply> replies) {
        return new GuestReplySummary(
                replies.size(),
                replies.stream().filter(GuestReply::isAttending).count(),
                replies.stream().mapToInt(GuestReply::getPartySize).sum(),
                replies.stream().map(r -> new Item(r.getName(), r.isAttending(), r.getPartySize(), r.getMessage(), r.getCreatedAt())).toList());
    }
}
