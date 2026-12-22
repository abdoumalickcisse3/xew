package studio.milk4code.xew.payment.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

/** Un passage chez un opérateur. Il est enregistré avant de l'appeler : rien ne se perd si le serveur s'arrête au milieu. */
@Entity
@Table(name = "payment_attempts")
public class PaymentAttempt {
    public enum Status { OPEN, SUCCEEDED, FAILED, EXPIRED, REVIEW }

    @Id private UUID id;
    private UUID paymentId;
    @Enumerated(EnumType.STRING) private PaymentMethod method;
    @Enumerated(EnumType.STRING) private Status status;
    private int amountXof;
    private String providerId;
    private String launchUrl;
    private String transactionId;
    private Instant expiresAt;
    @CreationTimestamp private Instant createdAt;
    @UpdateTimestamp private Instant updatedAt;

    protected PaymentAttempt() {}

    public PaymentAttempt(UUID paymentId, PaymentMethod method, int amountXof) {
        this.id = UUID.randomUUID();
        this.paymentId = paymentId;
        this.method = method;
        this.status = Status.OPEN;
        this.amountXof = amountXof;
    }

    public void launched(String providerId, String launchUrl, Instant expiresAt) {
        this.providerId = providerId;
        this.launchUrl = launchUrl;
        this.expiresAt = expiresAt;
    }

    public void close(Status status, String transactionId) {
        this.status = status;
        if (transactionId != null) this.transactionId = transactionId;
    }

    /** Peut-on y renvoyer la personne, avec assez de temps devant elle ? */
    public boolean usableFor(PaymentMethod method, int amountXof, Instant until) {
        return this.method == method && this.amountXof == amountXof && launchUrl != null && expiresAt.isAfter(until);
    }

    public UUID getId() { return id; }

    public UUID getPaymentId() { return paymentId; }

    public PaymentMethod getMethod() { return method; }

    public Status getStatus() { return status; }

    public int getAmountXof() { return amountXof; }

    public String getProviderId() { return providerId; }

    public String getLaunchUrl() { return launchUrl; }

    public Instant getCreatedAt() { return createdAt; }
}
