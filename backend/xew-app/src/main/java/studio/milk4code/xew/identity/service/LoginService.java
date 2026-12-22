package studio.milk4code.xew.identity.service;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import studio.milk4code.xew.audit.api.AuditLog;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.common.security.Secrets;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.identity.domain.LoginCode;
import studio.milk4code.xew.identity.domain.Session;
import studio.milk4code.xew.identity.domain.User;
import studio.milk4code.xew.identity.dto.request.CodeRequest;
import studio.milk4code.xew.identity.dto.request.LoginRequest;
import studio.milk4code.xew.identity.dto.response.CodeResponse;
import studio.milk4code.xew.identity.dto.response.LoginResponse;
import studio.milk4code.xew.identity.dto.response.UserResponse;
import studio.milk4code.xew.identity.repository.LoginCodeRepository;
import studio.milk4code.xew.identity.repository.SessionRepository;
import studio.milk4code.xew.identity.repository.UserRepository;

/**
 * Connexion par téléphone, sans mot de passe.
 * Un code de 4 chiffres se devine vite : 5 essais par code et 5 codes par jour et par numéro le protègent.
 */
@Service
@Transactional
public class LoginService {
    static final Duration RESEND_DELAY = Duration.ofSeconds(60);
    static final int MAX_CODES_PER_DAY = 5;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository users;
    private final LoginCodeRepository codes;
    private final SessionRepository sessions;
    private final ObjectProvider<CodeSender> sender;
    private final Secrets secrets;
    private final AuditLog audit;
    private final Clock clock;
    private final int maxCodesPerHour;

    LoginService(UserRepository users, LoginCodeRepository codes, SessionRepository sessions, ObjectProvider<CodeSender> sender, Secrets secrets,
            AuditLog audit, Clock clock, @Value("${xew.login.max-codes-per-hour}") int maxCodesPerHour) {
        this.users = users;
        this.codes = codes;
        this.sessions = sessions;
        this.sender = sender;
        this.secrets = secrets;
        this.audit = audit;
        this.clock = clock;
        this.maxCodesPerHour = maxCodesPerHour;
    }

    /** Répond pareil que le numéro soit déjà client ou non. */
    public CodeResponse sendCode(CodeRequest request) {
        var channel = sender.getIfAvailable();
        if (channel == null) throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "La connexion n'est pas encore ouverte");
        String phone = PhoneNumbers.normalize(request.phone());
        codes.lock(phone);
        Instant now = clock.instant();
        var recent = codes.findByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(phone, now.minus(Duration.ofDays(1)));
        if (!recent.isEmpty() && recent.getFirst().getCreatedAt().plus(RESEND_DELAY).isAfter(now)) throw tooMany("Attends une minute avant de redemander un code");
        if (recent.size() >= MAX_CODES_PER_DAY) throw tooMany("Trop de codes demandés aujourd'hui. Réessaie demain.");
        if (codes.countByCreatedAtAfter(now.minus(Duration.ofHours(1))) >= maxCodesPerHour) throw tooMany("Trop de monde se connecte en ce moment. Réessaie dans quelques minutes.");
        String code = "%04d".formatted(RANDOM.nextInt(10_000));
        codes.saveAndFlush(new LoginCode(phone, codeFingerprint(phone, code), now));
        channel.send(phone, code, request.language());
        return new CodeResponse(phone, (int) RESEND_DELAY.toSeconds());
    }

    /** Un essai raté doit rester compté : l'exception n'annule pas la transaction. */
    @Transactional(noRollbackFor = BusinessException.class)
    public LoginResponse login(LoginRequest request) {
        String phone = PhoneNumbers.normalize(request.phone());
        codes.lock(phone);
        Instant now = clock.instant();
        // Seul le dernier code envoyé compte.
        var code = codes.findByPhoneAndCreatedAtAfterOrderByCreatedAtDesc(phone, now.minus(LoginCode.LIFETIME)).stream().findFirst()
                .filter(c -> c.isOpen(now)).orElseThrow(LoginService::wrongCode);
        code.countAttempt();
        if (!Secrets.same(code.getCodeHash(), codeFingerprint(phone, request.code()))) {
            audit.record("anonymous", "LOGIN_FAILED", null);
            throw wrongCode();
        }
        code.use(now);
        var user = users.findByPhone(phone).orElseGet(() -> users.saveAndFlush(new User(phone, request.language())));
        byte[] random = new byte[32];
        RANDOM.nextBytes(random);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(random);
        var session = sessions.save(new Session(secrets.fingerprint(token), user.getId(), now));
        audit.record(user.getId().toString(), "LOGIN", null);
        return new LoginResponse(token, session.getExpiresAt(), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public Optional<CurrentUser> authenticate(String token) {
        return sessions.findByTokenHashAndExpiresAtAfter(secrets.fingerprint(token), clock.instant())
                .map(s -> new CurrentUser(s.getUserId(), CurrentUser.Role.CUSTOMER));
    }

    public void logout(String token) {
        sessions.deleteByTokenHash(secrets.fingerprint(token));
    }

    @Scheduled(cron = "0 30 3 * * *", zone = "Africa/Dakar")
    void cleanUp() {
        codes.deleteByCreatedAtBefore(clock.instant().minus(Duration.ofDays(2)));
        sessions.deleteByExpiresAtBefore(clock.instant());
    }

    /** Le numéro fait partie de l'empreinte : un code ne vaut que pour lui. */
    private String codeFingerprint(String phone, String code) {
        return secrets.fingerprint("login:" + phone + ":" + code);
    }

    private static BusinessException wrongCode() {
        return new BusinessException(HttpStatus.UNAUTHORIZED, "Ce code n'est pas bon ou n'est plus valable");
    }

    private static BusinessException tooMany(String message) {
        return new BusinessException(HttpStatus.TOO_MANY_REQUESTS, message);
    }
}
