package studio.milk4code.xew.event.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;
import studio.milk4code.xew.event.EventDetails;

@Entity
@Table(name = "events")
public class Event {
    public enum Status { DRAFT, PUBLISHED }

    @Id private UUID id;
    private UUID ownerId;
    private String slug;
    @Enumerated(EnumType.STRING) private Status status;
    @JdbcTypeCode(SqlTypes.JSON) private EventDetails details;
    @Version private Long version;
    @CreationTimestamp private Instant createdAt;
    @UpdateTimestamp private Instant updatedAt;

    protected Event() {}

    public Event(UUID ownerId, String slug, EventDetails details) {
        this.id = UUID.randomUUID();
        this.ownerId = ownerId;
        this.slug = slug;
        this.status = Status.DRAFT;
        this.details = details;
    }

    public void update(EventDetails details) {
        this.details = details;
    }

    public void publish() {
        status = Status.PUBLISHED;
    }

    public boolean isPublished() {
        return status == Status.PUBLISHED;
    }

    public UUID getId() { return id; }

    public UUID getOwnerId() { return ownerId; }

    public String getSlug() { return slug; }

    public Status getStatus() { return status; }

    public EventDetails getDetails() { return details; }

    public Instant getCreatedAt() { return createdAt; }
}
