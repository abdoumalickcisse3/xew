package studio.milk4code.xew.payment.provider;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.net.http.HttpClient;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import studio.milk4code.xew.identity.domain.Session;
import studio.milk4code.xew.payment.domain.PaymentMethod;

/** Wave, par son API Checkout : https://docs.wave.com/checkout */
@Component
@ConditionalOnExpression("!'${xew.payment.wave.api-key}'.isBlank()")
class WaveProvider implements PaymentProvider {
    private static final String SESSIONS = "/v1/checkout/sessions";
    private final RestClient http;

    WaveProvider(@Value("${xew.payment.wave.api-key}") String key, @Value("${xew.payment.wave.webhook-secret}") String webhookSecret,
            @Value("${xew.payment.wave.url}") String url, @Value("${xew.web-url}") String webUrl) {
        if (webhookSecret.isBlank()) throw new IllegalStateException("XEW_WAVE_WEBHOOK_SECRET manque : sans lui, les messages de Wave seraient refusés");
        if (!webUrl.startsWith("https://")) throw new IllegalStateException("XEW_WEB_URL doit commencer par https:// : Wave refuse les autres adresses de retour");
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build());
        // Wave attend notre réponse à ses messages moins de cinq secondes, et nous l'appelons pendant ce temps.
        factory.setReadTimeout(Duration.ofSeconds(4));
        this.http = RestClient.builder().requestFactory(factory).baseUrl(url).defaultHeader("Authorization", "Bearer " + key).build();
    }

    @Override
    public PaymentMethod method() {
        return PaymentMethod.WAVE;
    }

    @Override
    public Checkout create(UUID reference, int amountXof, String returnUrl) {
        try {
            var s = http.post().uri(SESSIONS).body(Map.of("amount", String.valueOf(amountXof), "currency", "XOF",
                    "client_reference", reference.toString(), "success_url", returnUrl, "error_url", returnUrl)).retrieve().body(Session.class);
            if (s == null || s.id() == null || s.launchUrl() == null || !s.launchUrl().startsWith("https://") || s.expires() == null) throw new Unavailable("Réponse de Wave incomplète", null);
            return new Checkout(s.id(), s.launchUrl(), s.expires());
        } catch (RestClientException e) {
            throw new Unavailable("Wave a refusé d'ouvrir le paiement", e);
        }
    }

    @Override
    public Outcome fetch(String providerId) {
        try {
            var s = http.get().uri(SESSIONS + "/{id}", providerId).retrieve().body(Session.class);
            if (s == null || !providerId.equals(s.id()) || s.amount() == null) throw new Unavailable("Réponse de Wave incomplète", null);
            var result = "succeeded".equals(s.payment()) ? Result.SUCCEEDED : "expired".equals(s.checkout()) ? Result.EXPIRED : Result.OPEN;
            // Un paiement refusé laisse la page de Wave ouverte : la personne peut y réessayer.
            return new Outcome(result, new BigDecimal(s.amount()).intValueExact(), s.currency(), s.transactionId());
        } catch (RestClientException | ArithmeticException | NumberFormatException e) {
            throw new Unavailable("Wave n'a pas donné l'état du paiement", e);
        }
    }

    @Override
    public Outcome cancel(String providerId) {
        try {
            http.post().uri(SESSIONS + "/{id}/expire", providerId).retrieve().toBodilessEntity();
        } catch (HttpClientErrorException e) {
            // Déjà payé ou déjà fermé : la lecture qui suit dit lequel des deux.
        } catch (RestClientException e) {
            throw new Unavailable("Wave n'a pas fermé le paiement", e);
        }
        return fetch(providerId);
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Session(
            String id,
            String amount,
            String currency,
            @JsonProperty("checkout_status") String checkout,
            @JsonProperty("payment_status") String payment,
            @JsonProperty("transaction_id") String transactionId,
            @JsonProperty("wave_launch_url") String launchUrl,
            @JsonProperty("when_expires") Instant expires) {}
}
