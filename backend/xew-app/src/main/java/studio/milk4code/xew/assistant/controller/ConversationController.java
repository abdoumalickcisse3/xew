package studio.milk4code.xew.assistant.controller;

import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.assistant.dto.request.ConversationRequest;
import studio.milk4code.xew.assistant.dto.request.ToolRequest;
import studio.milk4code.xew.assistant.dto.response.ConnectionResponse;
import studio.milk4code.xew.assistant.dto.response.ToolResponse;
import studio.milk4code.xew.assistant.service.ConversationService;
import studio.milk4code.xew.identity.api.CurrentUser;

/** L'agent vocal. La voix passe du téléphone à Google ; les décisions passent par ici. */
@RestController
@RequestMapping("/api/v1/conversations")
class ConversationController {
    private final ConversationService conversations;

    ConversationController(ConversationService conversations) {
        this.conversations = conversations;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ConnectionResponse start(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @Valid @RequestBody ConversationRequest request) {
        return conversations.start(user, request.eventId());
    }

    @PostMapping("/{id}/connections")
    @ResponseStatus(HttpStatus.CREATED)
    ConnectionResponse reconnect(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return conversations.reconnect(user, id);
    }

    @PostMapping("/{id}/tools")
    ToolResponse execute(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @Valid @RequestBody ToolRequest request) {
        return conversations.execute(user, id, request);
    }
}
