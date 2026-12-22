package studio.milk4code.xew.common.security;

import static java.nio.charset.StandardCharsets.UTF_8;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Empreintes avec la clé du serveur : une copie de la base seule ne permet pas de retrouver un code. */
@Component
public class Secrets {
    private final SecretKeySpec key;

    Secrets(@Value("${xew.secret}") String secret) {
        if (secret.length() < 32) throw new IllegalStateException("XEW_SECRET doit contenir au moins 32 caractères");
        key = new SecretKeySpec(secret.getBytes(UTF_8), "HmacSHA256");
    }

    public String fingerprint(String value) {
        return hmac(key, value);
    }

    /** Signature HMAC-SHA256 avec un secret partagé avec un autre service. */
    public static String hmac(String secret, String value) {
        return hmac(new SecretKeySpec(secret.getBytes(UTF_8), "HmacSHA256"), value);
    }

    private static String hmac(SecretKeySpec key, String value) {
        try {
            var mac = Mac.getInstance("HmacSHA256");
            mac.init(key);
            return HexFormat.of().formatHex(mac.doFinal(value.getBytes(UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    /** Compare sans révéler, par le temps de réponse, où se trouve la différence. */
    public static boolean same(String a, String b) {
        return MessageDigest.isEqual(a.getBytes(UTF_8), b.getBytes(UTF_8));
    }
}
