package studio.milk4code.xew.notification.whatsapp;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import studio.milk4code.xew.notification.api.WhatsAppMessenger;

/** WhatsApp par la passerelle Konekt, comme dans avicare-platform. Le secret, le numéro et le message ne vont jamais dans le journal. */
@Component
class KonektWhatsAppClient implements WhatsAppMessenger {
    private final RestClient http;
    private final boolean configured;

    KonektWhatsAppClient(@Value("${xew.whatsapp.konekt-url}") String url, @Value("${xew.whatsapp.konekt-secret}") String secret) {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build());
        // L'application attend la réponse dix secondes au plus.
        factory.setReadTimeout(Duration.ofSeconds(5));
        this.configured = !url.isBlank() && !secret.isBlank();
        this.http = RestClient.builder().requestFactory(factory).baseUrl(url).defaultHeader("X-WA-SECRET", secret).build();
    }

    @Override
    public boolean sendNow(String phone, String message) {
        if (!configured) return failed("KONEKT_BASE_URL ou KONEKT_API_SECRET est vide");
        try {
            // Konekt attend l'indicatif sans le « + ».
            http.post().uri("/send").contentType(MediaType.APPLICATION_JSON).body(Map.of("phone", phone.substring(1), "message", message)).retrieve().toBodilessEntity();
            return true;
        } catch (RestClientResponseException e) {
            return failed("HTTP " + e.getStatusCode().value());
        } catch (RestClientException e) {
            return failed(e.getClass().getSimpleName());
        }
    }

    private boolean failed(String why) {
        LoggerFactory.getLogger(getClass()).error("Message WhatsApp non envoyé : {}", why);
        return false;
    }
}
