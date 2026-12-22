package studio.milk4code.xew.common.security;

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

/**
 * Tout est fermé sauf les pages des invités et l'état de santé : une nouvelle route est protégée par défaut.
 * Provisoire : sera remplacé par de vrais comptes avec la connexion par téléphone.
 */
@Component
class AdminTokenFilter extends OncePerRequestFilter {
    private final byte[] expected;

    AdminTokenFilter(@Value("${xew.admin-token}") String token) {
        if (token.length() < 24) throw new IllegalStateException("XEW_ADMIN_TOKEN doit contenir au moins 24 caractères");
        expected = ("Bearer " + token).getBytes(UTF_8);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path.startsWith("/api/v1/public/") || path.equals("/actuator/health");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
        String received = request.getHeader("Authorization");
        if (received != null && MessageDigest.isEqual(received.getBytes(UTF_8), expected)) chain.doFilter(request, response);
        else response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    }
}
