package studio.milk4code.xew.payment.service;

import java.net.URI;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.payment.dto.response.PaymentPageResponse.Transfer;
import studio.milk4code.xew.payment.domain.Payment;

/** Où envoyer l'argent de téléphone à téléphone, en attendant un compte marchand. Rien de tout cela n'est dans le dépôt. */
@Component
class TransferSettings {
    private final String phone;
    private final String name;
    private final String link;

    TransferSettings(@Value("${xew.payment.transfer.phone}") String phone, @Value("${xew.payment.transfer.name}") String name, @Value("${xew.payment.transfer.link}") String link) {
        this.phone = phone.strip();
        this.name = name.strip();
        this.link = link.strip();
        if (!this.link.isEmpty() && !"https".equals(URI.create(linkFor(1)).getScheme())) throw new IllegalStateException("XEW_TRANSFER_LINK doit commencer par https://");
    }

    boolean isOpen() {
        return !phone.isEmpty();
    }

    /** Ce que la page montre. Vide quand aucun numéro n'est réglé. */
    Transfer of(Payment payment, Integer amountXof) {
        if (!isOpen()) return null;
        return new Transfer(phone, name.isEmpty() ? null : name, link.isEmpty() || amountXof == null ? null : linkFor(amountXof), payment.getReference(), payment.isSent(amountXof), payment.isNotFound());
    }

    private String linkFor(int amountXof) {
        return link.replace("{amount}", String.valueOf(amountXof));
    }
}
