package studio.milk4code.xew.event.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;

/** Une photo d'une fête. Son id, impossible à deviner, est aussi son adresse. */
@Entity
@Table(name = "event_photos")
public class EventPhoto {
    @Id private UUID id;
    private UUID eventId;
    private int width;
    private int height;
    @CreationTimestamp private Instant createdAt;

    protected EventPhoto() {}

    public EventPhoto(UUID id, UUID eventId, int width, int height) {
        this.id = id;
        this.eventId = eventId;
        this.width = width;
        this.height = height;
    }

    public UUID getId() { return id; }

    public UUID getEventId() { return eventId; }
}
