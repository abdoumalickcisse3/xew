package studio.milk4code.xew.assistant.dto;

import jakarta.validation.constraints.NotNull;

/** De quoi ouvrir une seule connexion vers l'IA. Le jeton contient déjà la consigne : le téléphone ne peut pas la changer. */
public record ConnectionResponse(@NotNull String token, @NotNull String model, @NotNull ConversationState state) {}
