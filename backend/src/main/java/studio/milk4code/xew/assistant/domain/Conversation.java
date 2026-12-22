package studio.milk4code.xew.assistant.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

/** Où en est la discussion : c'est le serveur qui le sait, jamais l'IA ni le téléphone. */
@Entity
@Table(name = "conversations")
public class Conversation {
    @Id private UUID id;
    private UUID ownerId;
    private UUID eventId;
    /** Ce que la personne ne sait pas encore et donnera plus tard. */
    @JdbcTypeCode(SqlTypes.JSON) private List<String> postponed = List.of();
    private boolean memoriesAnswered;
    private Integer quotedPriceXof;
    private Instant acceptedAt;
    private Instant endedAt;
    private int connections;
    @Version private Long version;
    @CreationTimestamp private Instant createdAt;
    @UpdateTimestamp private Instant updatedAt;

    protected Conversation() {}

    public Conversation(UUID ownerId, UUID eventId, boolean memoriesAnswered) {
        this.id = UUID.randomUUID();
        this.ownerId = ownerId;
        this.eventId = eventId;
        this.memoriesAnswered = memoriesAnswered;
    }

    public void countConnection() { connections++; }

    public void about(UUID eventId) { this.eventId = eventId; }

    public void postpone(Collection<String> fields) { postponed = List.copyOf(fields); }

    public void answerMemories() { memoriesAnswered = true; }

    public void quote(int priceXof) {
        if (!Integer.valueOf(priceXof).equals(quotedPriceXof)) acceptedAt = null;
        quotedPriceXof = priceXof;
    }

    /** La formule a changé : l'accord portait sur un autre prix. */
    public void cancelQuote() {
        quotedPriceXof = null;
        acceptedAt = null;
    }

    public void accept(Instant now) { if (acceptedAt == null) acceptedAt = now; }

    public void end(Instant now) { endedAt = now; }

    public UUID getId() { return id; }

    public UUID getEventId() { return eventId; }

    public List<String> getPostponed() { return postponed; }

    public boolean isMemoriesAnswered() { return memoriesAnswered; }

    public Integer getQuotedPriceXof() { return quotedPriceXof; }

    public boolean isAccepted() { return acceptedAt != null; }

    public boolean isEnded() { return endedAt != null; }

    public int getConnections() { return connections; }
}
