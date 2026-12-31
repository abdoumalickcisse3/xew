package studio.milk4code.xew.event.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import studio.milk4code.xew.event.domain.Event;

public interface EventRepository extends JpaRepository<Event, UUID> {
    List<Event> findTop200ByOrderByCreatedAtDesc();

    List<Event> findTop200ByOwnerIdOrderByCreatedAtDesc(UUID ownerId);

    Optional<Event> findByIdAndOwnerId(UUID id, UUID ownerId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("DELETE FROM Event e WHERE e.id = :id")
    void eraseById(UUID id);

    Optional<Event> findBySlugAndStatus(String slug, Event.Status status);
}
