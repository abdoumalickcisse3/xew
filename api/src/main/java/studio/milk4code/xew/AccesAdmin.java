package studio.milk4code.xew;

import static java.nio.charset.StandardCharsets.UTF_8;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.security.MessageDigest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Tout est fermé sauf les pages des invités et l'état de santé : une nouvelle route est donc protégée par défaut. */
@Component
class AccesAdmin extends OncePerRequestFilter {
    private final byte[] attendu;

    AccesAdmin(@Value("${xew.jeton-admin}") String jeton) {
        if (jeton.length() < 24) throw new IllegalStateException("XEW_JETON_ADMIN doit contenir au moins 24 caractères");
        attendu = ("Bearer " + jeton).getBytes(UTF_8);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest requete) {
        String chemin = requete.getRequestURI();
        return chemin.startsWith("/api/public/") || chemin.equals("/actuator/health");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest requete, HttpServletResponse reponse, FilterChain suite) throws ServletException, IOException {
        String recu = requete.getHeader("Authorization");
        if (recu != null && MessageDigest.isEqual(recu.getBytes(UTF_8), attendu)) suite.doFilter(requete, reponse);
        else reponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    }
}
