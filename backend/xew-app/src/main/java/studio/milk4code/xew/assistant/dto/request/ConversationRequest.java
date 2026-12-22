package studio.milk4code.xew.assistant.dto.request;

import java.util.UUID;

/** Sans eventId, la conversation commence une nouvelle fête. */
public record ConversationRequest(UUID eventId) {}
