package studio.milk4code.xew.common.web;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Limite ce qu'une même adresse peut envoyer sans être connectée.
 * Les plafonds sont larges : au Sénégal, beaucoup de téléphones partagent la même adresse internet.
 * Les compteurs sont en mémoire, ce qui suffit tant qu'il n'y a qu'un serveur.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
class RateLimitFilter extends OncePerRequestFilter {
    private static final int MAX = 120;
    private final Cache<String, AtomicInteger> counters = Caffeine.newBuilder().expireAfterWrite(Duration.ofMinutes(10)).maximumSize(100_000).build();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return !request.getMethod().equals("POST") || !(path.startsWith("/api/v1/auth/") || path.startsWith("/api/v1/public/"));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
        if (counters.get(request.getRemoteAddr(), _ -> new AtomicInteger()).incrementAndGet() > MAX) {
            ProblemWriter.write(response, 429, "Trop de demandes. Réessaie dans quelques minutes.");
            return;
        }
        chain.doFilter(request, response);
    }
}
