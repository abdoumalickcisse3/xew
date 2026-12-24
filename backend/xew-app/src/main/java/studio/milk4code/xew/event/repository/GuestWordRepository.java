package studio.milk4code.xew.event.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import studio.milk4code.xew.event.domain.GuestWord;

public interface GuestWordRepository extends JpaRepository<GuestWord, UUID> {
    int countByEventId(UUID eventId);

    List<GuestWord> findByEventIdOrderByCreatedAtAscIdAsc(UUID eventId);

    List<GuestWord> findByEventIdAndApprovedTrueOrderByCreatedAtAscIdAsc(UUID eventId);

    Optional<GuestWord> findByIdAndEventId(UUID id, UUID eventId);
}
