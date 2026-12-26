package studio.milk4code.xew.event.api;

import java.util.UUID;

/** Une fête vue depuis la liste des commandes. `ownerId` est vide pour une fête créée par l'équipe Xew. */
public record OrderSheet(UUID ownerId, String slug, boolean published, EventDetails details, Integer acceptedXof, Integer paidXof, long replies) {}
