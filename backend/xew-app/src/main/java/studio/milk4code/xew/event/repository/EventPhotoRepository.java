package studio.milk4code.xew.event.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import studio.milk4code.xew.event.domain.EventPhoto;

public interface EventPhotoRepository extends JpaRepository<EventPhoto, UUID> {
    /** Dans l'ordre d'arrivée : la première est la couverture. */
    List<EventPhoto> findByEventIdInOrderByCreatedAtAscIdAsc(Collection<UUID> eventIds);

    int countByEventId(UUID eventId);

    Optional<EventPhoto> findByIdAndEventId(UUID id, UUID eventId);
}
