package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import studio.milk4code.xew.event.domain.GuestReply;

public record GuestReplySummary(@NotNull Long total, @NotNull Long attending, @NotNull Integer people, @NotNull Integer children, @NotNull List<Item> replies) {
    public record Item(@NotNull String name, @NotNull Boolean attending, @NotNull Integer partySize, @NotNull String message, @NotNull Integer children, @NotNull String allergies, @NotNull Instant createdAt) {}

    public static GuestReplySummary from(List<GuestReply> replies) {
        return new GuestReplySummary(
                (long) replies.size(),
                replies.stream().filter(GuestReply::isAttending).count(),
                replies.stream().mapToInt(GuestReply::getPartySize).sum(),
                replies.stream().mapToInt(GuestReply::getChildren).sum(),
                replies.stream().map(r -> new Item(r.getName(), r.isAttending(), r.getPartySize(), r.getMessage(), r.getChildren(), r.getAllergies(), r.getCreatedAt())).toList());
    }
}
