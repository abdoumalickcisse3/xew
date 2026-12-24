package studio.milk4code.xew.event.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;

/** Le mot d'un invité, écrit ou à la voix. Il ne paraît qu'avec l'accord du client. */
@Entity
@Table(name = "guest_words")
public class GuestWord {
    @Id private UUID id;
    private UUID eventId;
    private String guestName;
    private String message;
    /** Absent quand le mot est seulement écrit. */
    private String voiceType;
    private boolean approved;
    @CreationTimestamp private Instant createdAt;

    protected GuestWord() {}

    public GuestWord(UUID id, UUID eventId, String guestName, String message, String voiceType) {
        this.id = id;
        this.eventId = eventId;
        this.guestName = guestName;
        this.message = message;
        this.voiceType = voiceType;
    }

    public void approve() {
        approved = true;
    }

    public UUID getId() { return id; }

    public String getGuestName() { return guestName; }

    public String getMessage() { return message; }

    public String getVoiceType() { return voiceType; }

    public boolean isApproved() { return approved; }
}
