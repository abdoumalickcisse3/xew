package studio.milk4code.xew.payment.domain;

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
    private Integer paidXof;
    private Instant paidAt;
    private Instant createdAt;

    protected Payment() {}

    public void pay(int amountXof, Instant now) {
        paidXof = amountXof;
        paidAt = now;
    }

    public UUID getId() { return id; }

    public UUID getEventId() { return eventId; }

    public String getToken() { return token; }

    public Integer getPaidXof() { return paidXof; }

    public boolean isPaid() { return paidAt != null; }
}
