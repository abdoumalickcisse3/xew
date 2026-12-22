package studio.milk4code.xew.identity.service;

import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.identity.domain.User;

/** Développement seulement : le code s'écrit dans le journal au lieu de partir par message. */
@Component
@ConditionalOnProperty(name = "xew.login.sender", havingValue = "console")
class ConsoleCodeSender implements CodeSender {
    @Override
    public void send(String phone, String code, User.Language language) {
        LoggerFactory.getLogger(getClass()).warn("Code de connexion pour {} : {}", phone, code);
    }
}
