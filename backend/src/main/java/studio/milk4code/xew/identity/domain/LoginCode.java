package studio.milk4code.xew.identity.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "login_codes")
public class LoginCode {
    public static final Duration LIFETIME = Duration.ofMinutes(10);
    public static final int MAX_ATTEMPTS = 5;

    @Id private UUID id;
    private String phone;
    private String codeHash;
    private int attempts;
    private Instant createdAt;
    private Instant expiresAt;
    private Instant usedAt;

    protected LoginCode() {}

    public LoginCode(String phone, String codeHash, Instant now) {
        this.id = UUID.randomUUID();
        this.phone = phone;
        this.codeHash = codeHash;
        this.createdAt = now;
        this.expiresAt = now.plus(LIFETIME);
    }

    public boolean isOpen(Instant now) {
        return usedAt == null && attempts < MAX_ATTEMPTS && now.isBefore(expiresAt);
    }

    public void countAttempt() {
        attempts++;
    }

    public void use(Instant now) {
        usedAt = now;
    }

    public String getCodeHash() { return codeHash; }

    public Instant getCreatedAt() { return createdAt; }
}
