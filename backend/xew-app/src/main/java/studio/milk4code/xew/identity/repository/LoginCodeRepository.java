package studio.milk4code.xew.identity.repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import studio.milk4code.xew.identity.domain.LoginCode;

public interface LoginCodeRepository extends JpaRepository<LoginCode, UUID> {
    /** Une seule demande à la fois par numéro, jusqu'à la fin de la transaction. */
    @Query(value = "SELECT 1 FROM (SELECT pg_advisory_xact_lock(hashtextextended(:phone, 0))) AS l", nativeQuery = true)
    Integer lock(String phone);

    List<LoginCode> findByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(String phone, Instant since);

    long countByCreatedAtAfter(Instant since);

    void deleteByCreatedAtBefore(Instant limit);
}
