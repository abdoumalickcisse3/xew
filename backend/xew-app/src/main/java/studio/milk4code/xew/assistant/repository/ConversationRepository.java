package studio.milk4code.xew.assistant.repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import studio.milk4code.xew.assistant.domain.Conversation;

public interface ConversationRepository extends JpaRepository<Conversation, UUID> {
    Optional<Conversation> findByIdAndOwnerId(UUID id, UUID ownerId);

    long countByOwnerIdAndCreatedAtAfter(UUID ownerId, Instant since);
}
