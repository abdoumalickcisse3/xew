package studio.milk4code.xew.identity.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import studio.milk4code.xew.common.web.ProblemWriter;
import studio.milk4code.xew.identity.service.LoginService;

/** Tout est fermé sauf ce qui est listé ici : une nouvelle route est protégée par défaut. */
@Configuration
class SecurityConfig {
    @Bean
    SecurityFilterChain security(HttpSecurity http, LoginService login, @Value("${xew.admin-token}") String adminToken) {
        if (adminToken.length() < 24) throw new IllegalStateException("XEW_ADMIN_TOKEN doit contenir au moins 24 caractères");
        return http
                // Pas de cookie côté backend : la protection CSRF n'a rien à protéger ici.
                .csrf(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(new TokenFilter(login, adminToken), UsernamePasswordAuthenticationFilter.class)
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/api/v1/public/**", "/actuator/health/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/codes", "/api/v1/auth/sessions").permitAll()
                        // Fermé par la signature de l'opérateur, vérifiée dans le contrôleur.
                        .requestMatchers(HttpMethod.POST, "/api/v1/webhooks/**").permitAll()
                        // Vide en production : springdoc y est éteint.
                        .requestMatchers("/v3/api-docs").permitAll()
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((_, response, _) -> ProblemWriter.write(response, 401, "Connecte-toi pour continuer"))
                        .accessDeniedHandler((_, response, _) -> ProblemWriter.write(response, 403, "Tu n'as pas accès à cette page")))
                .build();
    }

    /** Empêche Spring de créer un compte par défaut : Xew n'a pas de mot de passe. */
    @Bean
    UserDetailsService noPasswordAccounts() {
        return name -> { throw new UsernameNotFoundException(name); };
    }
}
