package studio.milk4code.xew.payment.provider;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.common.security.Secrets;

/** Reconnaît un message envoyé par Wave : https://docs.wave.com/webhook */
@Component
public class WaveSignature {
    private static final Duration MAX_AGE = Duration.ofMinutes(5);
    private final String secret;
    private final Clock clock;

    WaveSignature(@Value("${xew.payment.wave.webhook-secret}") String secret, Clock clock) {
        this.secret = secret;
        this.clock = clock;
    }

    /** L'en-tête a la forme « t=1639081943,v1=…,v1=… » : il y a deux signatures pendant un changement de secret. */
    public boolean isValid(String header, String body) {
        if (secret.isBlank() || header == null) return false;
        String timestamp = null;
        var signatures = new ArrayList<String>();
        for (String part : header.split(",")) {
            String p = part.strip();
            if (p.startsWith("t=")) timestamp = p.substring(2);
            else if (p.startsWith("v1=")) signatures.add(p.substring(3));
        }
        if (timestamp == null || !timestamp.matches("\\d{1,11}")) return false;
        var age = Duration.between(Instant.ofEpochSecond(Long.parseLong(timestamp)), clock.instant()).abs();
        String expected = Secrets.hmac(secret, timestamp + body);
        return age.compareTo(MAX_AGE) <= 0 && signatures.stream().anyMatch(s -> Secrets.same(s, expected));
    }
}
