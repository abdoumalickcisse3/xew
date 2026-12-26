package studio.milk4code.xew.identity.api;

import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.identity.service.ContactService;

/** Le numéro d'un client, pour lui écrire. */
@Component
public class Contacts {
    private final ContactService contacts;

    Contacts(ContactService contacts) {
        this.contacts = contacts;
    }

    public Optional<String> phoneOf(UUID userId) {
        return contacts.phoneOf(userId);
    }

    /** « 77 123 45 67 » devient +221771234567. Refuse ce qui n'est pas un portable. */
    public String normalize(String phone) {
        return contacts.normalize(phone);
    }

    /** Le compte de ce numéro, créé au besoin. Il ne s'ouvre qu'avec un code reçu sur ce téléphone. */
    public UUID accountOf(String phone) {
        return contacts.accountOf(phone);
    }
}
