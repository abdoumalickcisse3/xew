package studio.milk4code.xew.identity.service;

import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import studio.milk4code.xew.identity.domain.User;
import studio.milk4code.xew.identity.repository.LoginCodeRepository;
import studio.milk4code.xew.identity.repository.UserRepository;

@Service
@Transactional
public class ContactService {
    private final UserRepository users;
    private final LoginCodeRepository codes;

    ContactService(UserRepository users, LoginCodeRepository codes) {
        this.users = users;
        this.codes = codes;
    }

    @Transactional(readOnly = true)
    public Optional<String> phoneOf(UUID userId) {
        return users.findById(userId).map(User::getPhone);
    }

    public String normalize(String phone) {
        return PhoneNumbers.normalize(phone);
    }

    public UUID accountOf(String phone) {
        String number = PhoneNumbers.normalize(phone);
        // Le même verrou que la connexion : jamais deux comptes pour un numéro.
        codes.lock(number);
        return users.findByPhone(number).orElseGet(() -> users.saveAndFlush(new User(number, User.Language.FR))).getId();
    }
}
