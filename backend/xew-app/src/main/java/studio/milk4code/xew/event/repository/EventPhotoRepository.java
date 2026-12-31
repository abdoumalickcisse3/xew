package studio.milk4code.xew.event.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import studio.milk4code.xew.event.domain.EventPhoto;

public interface EventPhotoRepository extends JpaRepository<EventPhoto, UUID> {
    /** Les photos de l'invitation, dans l'ordre d'arrivée : la première est la couverture. */
    List<EventPhoto> findByEventIdInAndMomentIsNullOrderByCreatedAtAscIdAsc(Collection<UUID> eventIds);

    List<EventPhoto> findByEventId(UUID eventId);

    int countByEventIdAndMomentIsNull(UUID eventId);

    Optional<EventPhoto> findByIdAndEventIdAndMomentIsNull(UUID id, UUID eventId);

    /** L'album souvenir. */
    List<EventPhoto> findByEventIdAndMomentIsNotNullOrderByCreatedAtAscIdAsc(UUID eventId);

    List<EventPhoto> findByEventIdAndMomentIsNotNullAndApprovedTrueOrderByCreatedAtAscIdAsc(UUID eventId);

    int countByEventIdAndMomentIsNotNull(UUID eventId);

    Optional<EventPhoto> findByIdAndEventIdAndMomentIsNotNull(UUID id, UUID eventId);
}
