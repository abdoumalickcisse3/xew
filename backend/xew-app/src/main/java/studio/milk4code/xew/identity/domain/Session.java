package studio.milk4code.xew.identity.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sessions")
public class Session {
    /** Longue, parce que se reconnecter est difficile pour une personne qui ne lit pas. */
    public static final Duration LIFETIME = Duration.ofDays(90);

    @Id private UUID id;
    private String tokenHash;
    private UUID userId;
    private Instant createdAt;
    private Instant expiresAt;

    protected Session() {}

    public Session(String tokenHash, UUID userId, Instant now) {
        this.id = UUID.randomUUID();
        this.tokenHash = tokenHash;
        this.userId = userId;
        this.createdAt = now;
        this.expiresAt = now.plus(LIFETIME);
    }

    public UUID getUserId() { return userId; }

    public Instant getExpiresAt() { return expiresAt; }
}
