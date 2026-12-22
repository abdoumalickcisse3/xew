package studio.milk4code.xew.identity.service;

import studio.milk4code.xew.identity.domain.User;

/** Envoie le code de connexion. WhatsApp ou SMS se branchent ici sans toucher au reste. */
public interface CodeSender {
    void send(String phone, String code, User.Language language);
}
