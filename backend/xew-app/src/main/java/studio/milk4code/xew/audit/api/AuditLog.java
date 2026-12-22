package studio.milk4code.xew.audit.api;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/** Garde la trace des actions importantes : qui, quoi, quand, depuis où. Jamais de code, de jeton ni de contenu de fiche. */
@Service
public class AuditLog {
    private final JdbcClient db;

    AuditLog(JdbcClient db) {
        this.db = db;
    }

    /** S'écrit dans la même transaction que l'action : l'une n'existe pas sans l'autre. */
    public void record(String actor, String action, Object target) {
        String ip = RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes a ? a.getRequest().getRemoteAddr() : null;
        db.sql("INSERT INTO audit_log (actor, action, target, ip) VALUES (?, ?, ?, ?)")
                .params(actor, action, target == null ? null : target.toString(), ip).update();
    }
}
