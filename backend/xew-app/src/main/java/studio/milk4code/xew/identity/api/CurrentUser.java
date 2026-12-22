package studio.milk4code.xew.identity.api;

import java.util.UUID;

/** La personne qui fait la demande. L'équipe Xew n'a pas de compte client : son id est vide. */
public record CurrentUser(UUID id, Role role) {
    public enum Role { CUSTOMER, ADMIN }

    public static final CurrentUser XEW_TEAM = new CurrentUser(null, Role.ADMIN);

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }

    public String auditName() {
        return isAdmin() ? "xew" : id.toString();
    }
}
