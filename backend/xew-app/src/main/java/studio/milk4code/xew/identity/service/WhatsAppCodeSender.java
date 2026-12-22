package studio.milk4code.xew.identity.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.identity.domain.LoginCode;
import studio.milk4code.xew.identity.domain.User;
import studio.milk4code.xew.notification.api.WhatsAppMessenger;

/** Le code de connexion arrive par WhatsApp, à la place d'un SMS. */
@Component
@ConditionalOnProperty(name = "xew.login.sender", havingValue = "whatsapp")
class WhatsAppCodeSender implements CodeSender {
    private final WhatsAppMessenger whatsApp;

    WhatsAppCodeSender(WhatsAppMessenger whatsApp) {
        this.whatsApp = whatsApp;
    }

    @Override
    public void send(String phone, String code, User.Language language) {
        long minutes = LoginCode.LIFETIME.toMinutes();
        String message = language == User.Language.WO
                ? "Xew : sa code mooy *%s*. Dafay dox %d minutes. Bul ko jox kenn.".formatted(code, minutes)
                : "Xew : ton code est *%s*. Il marche pendant %d minutes. Ne le donne à personne.".formatted(code, minutes);
        // L'erreur annule aussi le code gardé : la personne peut réessayer tout de suite.
        if (!whatsApp.sendNow(phone, message)) throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "Le code n'est pas parti. Vérifie que ce numéro a WhatsApp, puis réessaie.");
    }
}
