package studio.milk4code.xew.event.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;
import studio.milk4code.xew.event.api.EventDetails.Memory;

/** Une photo d'une fête. Son id, impossible à deviner, est aussi son adresse. */
@Entity
@Table(name = "event_photos")
public class EventPhoto {
    @Id private UUID id;
    private UUID eventId;
    private int width;
    private int height;
    /** Absent pour une photo de l'invitation. */
    @Enumerated(EnumType.STRING) private Memory moment;
    /** L'invité qui l'a ajoutée. Absent pour une photo du client. */
    private String guestName;
    private boolean approved;
    @CreationTimestamp private Instant createdAt;

    protected EventPhoto() {}

    public EventPhoto(UUID id, UUID eventId, int width, int height, Memory moment) {
        this.id = id;
        this.eventId = eventId;
        this.width = width;
        this.height = height;
        this.moment = moment;
        this.approved = true;
    }

    /** Une photo d'invité attend l'accord du client. */
    public static EventPhoto fromGuest(UUID id, UUID eventId, int width, int height, String guestName) {
        var photo = new EventPhoto(id, eventId, width, height, Memory.DURING);
        photo.guestName = guestName;
        photo.approved = false;
        return photo;
    }

    public void approve() {
        approved = true;
    }

    public UUID getId() { return id; }

    public UUID getEventId() { return eventId; }

    public Memory getMoment() { return moment; }

    public String getGuestName() { return guestName; }

    public boolean isApproved() { return approved; }
}
