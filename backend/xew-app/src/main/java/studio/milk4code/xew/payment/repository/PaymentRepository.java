package studio.milk4code.xew.payment.repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import studio.milk4code.xew.payment.domain.Payment;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {
    Optional<Payment> findByEventId(UUID eventId);

    Optional<Payment> findByToken(String token);

    @Query("SELECT p.id FROM Payment p WHERE p.token = :token AND p.eventId IS NOT NULL")
    Optional<UUID> idOf(String token);

    @Query("SELECT p.id FROM Payment p WHERE p.eventId = :eventId")
    Optional<UUID> idOfEvent(UUID eventId);

    /** L'argent à vérifier d'abord, puis le plus récent. */
    @Query("SELECT p FROM Payment p WHERE p.eventId IS NOT NULL AND (p.sentAt IS NOT NULL OR p.paidAt IS NOT NULL) ORDER BY CASE WHEN p.paidAt IS NULL THEN 0 ELSE 1 END, COALESCE(p.sentAt, p.paidAt) DESC LIMIT 200")
    List<Payment> findOrders();

    /** Deux appuis en même temps donnent le même paiement. */
    @Modifying
    @Query(value = "INSERT INTO payments (id, event_id, token, created_at) VALUES (gen_random_uuid(), :eventId, :token, now()) ON CONFLICT (event_id) DO NOTHING", nativeQuery = true)
    void createOnce(UUID eventId, String token);

    /** Une seule décision à la fois par paiement, même si l'opérateur et la personne arrivent ensemble. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Payment p WHERE p.id = :id")
    Payment lock(UUID id);
}
