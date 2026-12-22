package studio.milk4code.xew.payment.provider;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.payment.domain.PaymentMethod;

/** Un faux opérateur pour les essais : personne ne paie. Il refuse de démarrer sur un vrai site. */
@Configuration
@ConditionalOnBooleanProperty("xew.payment.simulator")
public class Simulator {
    private final Cache<String, Fake> payments = Caffeine.newBuilder().expireAfterWrite(Duration.ofHours(1)).maximumSize(10_000).build();
    private final String webUrl;

    Simulator(@Value("${xew.web-url}") String webUrl, @Value("${xew.payment.wave.api-key}") String waveKey) {
        if (webUrl.startsWith("https://") || !waveKey.isBlank()) throw new IllegalStateException("XEW_PAYMENT_SIMULATOR ne sert qu'aux essais : retire-le du vrai site");
        this.webUrl = webUrl;
    }

    /** Ce que la fausse page de l'opérateur affiche. */
    public record Fake(PaymentMethod method, int amountXof, String returnUrl, boolean paid, boolean closed) {}

    public Fake get(String id) {
        var fake = payments.getIfPresent(id);
        if (fake == null) throw BusinessException.notFound("Paiement introuvable");
        return fake;
    }

    public Fake pay(String id) {
        get(id);
        return payments.asMap().computeIfPresent(id, (_, f) -> f.closed() ? f : new Fake(f.method(), f.amountXof(), f.returnUrl(), true, true));
    }

    @Bean
    PaymentProvider fakeWave() {
        return new Provider(PaymentMethod.WAVE);
    }

    @Bean
    PaymentProvider fakeOrangeMoney() {
        return new Provider(PaymentMethod.ORANGE_MONEY);
    }

    private final class Provider implements PaymentProvider {
        private final PaymentMethod method;

        Provider(PaymentMethod method) {
            this.method = method;
        }

        @Override
        public PaymentMethod method() {
            return method;
        }

        @Override
        public Checkout create(UUID reference, int amountXof, String returnUrl) {
            String id = "faux-" + reference;
            payments.put(id, new Fake(method, amountXof, returnUrl, false, false));
            return new Checkout(id, webUrl + "/payer/faux/" + id, Instant.now().plus(Duration.ofMinutes(30)));
        }

        @Override
        public Outcome fetch(String providerId) {
            var f = payments.getIfPresent(providerId);
            if (f == null) return new Outcome(Result.EXPIRED, 0, "XOF", null);
            return new Outcome(f.paid() ? Result.SUCCEEDED : f.closed() ? Result.EXPIRED : Result.OPEN, f.amountXof(), "XOF", f.paid() ? "FAUX-" + providerId : null);
        }

        @Override
        public Outcome cancel(String providerId) {
            payments.asMap().computeIfPresent(providerId, (_, f) -> new Fake(f.method(), f.amountXof(), f.returnUrl(), f.paid(), true));
            return fetch(providerId);
        }
    }
}
