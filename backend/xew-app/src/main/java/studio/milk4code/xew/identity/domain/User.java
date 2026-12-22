package studio.milk4code.xew.identity.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "users")
public class User {
    public enum Language { WO, FR }

    @Id private UUID id;
    private String phone;
    private String displayName;
    @Enumerated(EnumType.STRING) private Language language;
    @CreationTimestamp private Instant createdAt;
    @UpdateTimestamp private Instant updatedAt;

    protected User() {}

    public User(String phone, Language language) {
        this.id = UUID.randomUUID();
        this.phone = phone;
        this.language = language;
    }

    public void update(String displayName, Language language) {
        if (displayName != null) this.displayName = displayName;
        if (language != null) this.language = language;
    }

    public UUID getId() { return id; }

    public String getPhone() { return phone; }

    public String getDisplayName() { return displayName; }

    public Language getLanguage() { return language; }
}
