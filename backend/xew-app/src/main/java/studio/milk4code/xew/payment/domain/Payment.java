package studio.milk4code.xew.payment.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Le paiement d'une fête. Il n'a pas de montant tant qu'il n'est pas payé : c'est toujours le prix accepté qui compte. */
@Entity
@Table(name = "payments")
public class Payment {
    @Id private UUID id;
    private UUID eventId;
    private String token;
    @Column(updatable = false) private String reference;
    private Integer sentXof;
    private Instant sentAt;
    private Instant notFoundAt;
    private Integer paidXof;
    private Instant paidAt;
    private Instant createdAt;

    protected Payment() {}

    public void pay(int amountXof, Instant now) {
        paidXof = amountXof;
        paidAt = now;
    }

    /** Le client dit avoir envoyé cette somme de téléphone à téléphone. */
    public void announce(int amountXof, Instant now) {
        sentXof = amountXof;
        sentAt = now;
        notFoundAt = null;
    }

    public void notFound(Instant now) {
        notFoundAt = now;
    }

    /** Vrai pour le prix d'aujourd'hui seulement : si la formule change, il faut le redire. */
    public boolean isSent(Integer amountXof) {
        return sentXof != null && sentXof.equals(amountXof) && notFoundAt == null;
    }

    public boolean isNotFound() { return notFoundAt != null; }

    public UUID getId() { return id; }

    public UUID getEventId() { return eventId; }

    public String getToken() { return token; }

    public String getReference() { return reference; }

    public Integer getSentXof() { return sentXof; }

    public Instant getSentAt() { return sentAt; }

    public Instant getPaidAt() { return paidAt; }

    public Integer getPaidXof() { return paidXof; }

    public boolean isPaid() { return paidAt != null; }
}
