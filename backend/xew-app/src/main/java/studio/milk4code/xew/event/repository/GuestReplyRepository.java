package studio.milk4code.xew.event.repository;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import studio.milk4code.xew.event.domain.GuestReply;

public interface GuestReplyRepository extends JpaRepository<GuestReply, UUID> {
    long countByEventId(UUID eventId);

    List<GuestReply> findByEventIdOrderByCreatedAtDesc(UUID eventId);
}
