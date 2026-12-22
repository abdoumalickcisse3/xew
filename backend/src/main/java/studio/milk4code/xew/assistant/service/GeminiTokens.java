package studio.milk4code.xew.assistant.service;

import java.net.http.HttpClient;
import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import studio.milk4code.xew.common.error.BusinessException;

/** La clé Google ne quitte jamais le serveur : le téléphone reçoit un jeton d'une seule connexion. */
@Component
@ConditionalOnExpression("!'${xew.assistant.gemini-key}'.isBlank()")
class GeminiTokens implements LiveTokens {
    private static final Duration TO_CONNECT = Duration.ofMinutes(1);
    private static final Duration TO_TALK = Duration.ofMinutes(20);
    private final RestClient http;
    private final Clock clock;

    GeminiTokens(@Value("${xew.assistant.gemini-key}") String key, Clock clock) {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build());
        factory.setReadTimeout(Duration.ofSeconds(6));
        this.http = RestClient.builder().requestFactory(factory).baseUrl("https://generativelanguage.googleapis.com").defaultHeader("x-goog-api-key", key).build();
        this.clock = clock;
    }

    @Override
    public String create(Map<String, Object> setup) {
        var now = clock.instant();
        try {
            var body = Map.of("uses", 1, "newSessionExpireTime", now.plus(TO_CONNECT).toString(), "expireTime", now.plus(TO_TALK).toString(), "bidiGenerateContentSetup", setup);
            var token = http.post().uri("/v1beta/auth_tokens").body(body).retrieve().body(Token.class);
            if (token != null && token.name() != null) return token.name();
        } catch (RestClientException e) {
            LoggerFactory.getLogger(getClass()).error("Jeton Gemini refusé", e);
        }
        throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "Xew n'arrive pas à parler pour le moment. Réessaie dans un instant.");
    }

    @com.fasterxml.jackson.annotation.JsonIgnoreProperties(ignoreUnknown = true)
    record Token(String name) {}
}
