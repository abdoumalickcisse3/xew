package studio.milk4code.xew.assistant.dto;

import java.util.UUID;

/** Sans eventId, la conversation commence une nouvelle fête. */
public record ConversationRequest(UUID eventId) {}
