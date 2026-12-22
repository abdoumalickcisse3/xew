package studio.milk4code.xew.event.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "guest_replies")
public class GuestReply {
    @Id private UUID id;
    private UUID eventId;
    private String name;
    private boolean attending;
    private int partySize;
    private String message;
    @CreationTimestamp private Instant createdAt;

    protected GuestReply() {}

    public GuestReply(UUID eventId, String name, boolean attending, int partySize, String message) {
        this.id = UUID.randomUUID();
        this.eventId = eventId;
        this.name = name;
        this.attending = attending;
        this.partySize = attending ? partySize : 0;
        this.message = message;
    }

    public String getName() { return name; }

    public boolean isAttending() { return attending; }

    public int getPartySize() { return partySize; }

    public String getMessage() { return message; }

    public Instant getCreatedAt() { return createdAt; }
}
