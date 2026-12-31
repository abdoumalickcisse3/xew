package studio.milk4code.xew.event.repository;

import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import studio.milk4code.xew.event.domain.VoiceNote;

public interface VoiceNoteRepository extends JpaRepository<VoiceNote, UUID> {
    int countByPhoneAndCreatedAtAfter(String phone, Instant since);

    int countByCreatedAtAfter(Instant since);

    List<VoiceNote> findTop100ByHandledAtIsNullOrderByCreatedAtDesc();

    List<VoiceNote> findByEventId(UUID eventId);

    List<VoiceNote> findByHandledAtBefore(Instant before);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT n FROM VoiceNote n WHERE n.id = :id")
    Optional<VoiceNote> lock(UUID id);
}
