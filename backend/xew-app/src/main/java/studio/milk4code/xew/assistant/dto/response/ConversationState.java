package studio.milk4code.xew.assistant.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import studio.milk4code.xew.assistant.domain.Conversation;
import studio.milk4code.xew.event.api.EventSheet;

/** Ce que l'écran montre pendant la conversation. La fête est vide tant que rien n'a été compris. */
public record ConversationState(@NotNull UUID id, EventSheet event, Integer quotedPriceXof, @NotNull Boolean accepted, @NotNull Boolean ended) {
    public static ConversationState from(Conversation c, EventSheet event) {
        return new ConversationState(c.getId(), event, c.getQuotedPriceXof(), c.isAccepted(), c.isEnded());
    }
}
