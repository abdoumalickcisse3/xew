package studio.milk4code.xew.event.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import studio.milk4code.xew.event.domain.Event;

public interface EventRepository extends JpaRepository<Event, UUID> {
    List<Event> findTop200ByOrderByCreatedAtDesc();

    List<Event> findTop200ByOwnerIdOrderByCreatedAtDesc(UUID ownerId);

    Optional<Event> findByIdAndOwnerId(UUID id, UUID ownerId);

    Optional<Event> findBySlugAndStatus(String slug, Event.Status status);
}
