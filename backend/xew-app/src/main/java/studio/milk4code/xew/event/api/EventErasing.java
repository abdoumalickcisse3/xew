package studio.milk4code.xew.event.api;

import java.util.UUID;

/** Une fête va être effacée. Un domaine qui s'y oppose lève une erreur : rien n'est alors effacé. */
public record EventErasing(UUID eventId) {}
