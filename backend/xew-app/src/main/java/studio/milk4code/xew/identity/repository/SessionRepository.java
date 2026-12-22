package studio.milk4code.xew.identity.repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import studio.milk4code.xew.identity.domain.Session;

public interface SessionRepository extends JpaRepository<Session, UUID> {
    Optional<Session> findByTokenHashAndExpiresAtAfter(String tokenHash, Instant now);

    void deleteByTokenHash(String tokenHash);

    void deleteByExpiresAtBefore(Instant now);
}
