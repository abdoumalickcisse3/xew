package studio.milk4code.xew.event.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Une fête racontée à la voix, que l'équipe Xew écoute pour remplir la fiche. */
@Entity
@Table(name = "voice_notes")
public class VoiceNote {
    @Id private UUID id;
    private String phone;
    private String voiceType;
    private UUID eventId;
    private Instant handledAt;
    private Instant createdAt;

    protected VoiceNote() {}

    public VoiceNote(UUID id, String phone, String voiceType, Instant now) {
        this.id = id;
        this.phone = phone;
        this.voiceType = voiceType;
        this.createdAt = now;
    }

    public void becomes(UUID eventId, Instant now) {
        this.eventId = eventId;
        this.handledAt = now;
    }

    public UUID getId() { return id; }

    public String getPhone() { return phone; }

    public String getVoiceType() { return voiceType; }

    public boolean isHandled() { return handledAt != null; }

    public Instant getCreatedAt() { return createdAt; }
}
