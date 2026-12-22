package studio.milk4code.xew.payment.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import studio.milk4code.xew.payment.domain.PaymentAttempt;

public interface PaymentAttemptRepository extends JpaRepository<PaymentAttempt, UUID> {
    Optional<PaymentAttempt> findByPaymentIdAndStatus(UUID paymentId, PaymentAttempt.Status status);

    Optional<PaymentAttempt> findFirstByPaymentIdOrderByCreatedAtDesc(UUID paymentId);

    @Query("SELECT a.paymentId FROM PaymentAttempt a WHERE a.id = :id")
    UUID paymentIdOf(UUID id);

    Optional<PaymentAttempt> findByProviderId(String providerId);

    List<PaymentAttempt> findTop50ByStatusAndCreatedAtBeforeOrderByCreatedAt(PaymentAttempt.Status status, Instant before);
}
