package studio.milk4code.xew.notification.api;

public interface WhatsAppMessenger {
    /** Envoie tout de suite, à un numéro au format +221771234567. Rend faux si le message n'est pas parti. */
    boolean sendNow(String phone, String message);
}
