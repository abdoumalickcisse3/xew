package studio.milk4code.xew.identity.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Optional;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import studio.milk4code.xew.common.security.Secrets;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.identity.service.LoginService;

/** Reconnaît le jeton d'un client connecté, ou celui de l'équipe Xew. */
class TokenFilter extends OncePerRequestFilter {
    private final LoginService login;
    private final String adminToken;

    TokenFilter(LoginService login, String adminToken) {
        this.login = login;
        this.adminToken = adminToken;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring("Bearer ".length());
            var user = Secrets.same(token, adminToken) ? Optional.of(CurrentUser.XEW_TEAM) : login.authenticate(token);
            user.ifPresent(u -> {
                var context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(u, null, AuthorityUtils.createAuthorityList("ROLE_" + u.role())));
                SecurityContextHolder.setContext(context);
            });
        }
        chain.doFilter(request, response);
    }
}
