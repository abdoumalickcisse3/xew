package studio.milk4code.xew.payment.provider;

import java.time.Instant;
import java.util.UUID;
import studio.milk4code.xew.payment.domain.PaymentMethod;

/**
 * Un opérateur de paiement. Chaque appel peut échouer avec {@link Unavailable} :
 * on ne conclut alors rien, on redemande plus tard.
 */
public interface PaymentProvider {
    PaymentMethod method();

    /** La référence est la nôtre : elle permet de retrouver le paiement dans le tableau de bord de l'opérateur. */
    Checkout create(UUID reference, int amountXof, String returnUrl);

    Outcome fetch(String providerId);

    /** Ferme un paiement avant d'en ouvrir un autre. Si la personne vient de payer, la réponse le dit. */
    Outcome cancel(String providerId);

    record Checkout(String providerId, String launchUrl, Instant expiresAt) {}

    record Outcome(Result result, int amountXof, String currency, String transactionId) {}

    enum Result { OPEN, SUCCEEDED, EXPIRED }

    class Unavailable extends RuntimeException {
        public Unavailable(String message, Throwable cause) {
            super(message, cause);
        }
    }
}
