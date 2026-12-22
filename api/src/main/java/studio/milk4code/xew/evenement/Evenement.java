package studio.milk4code.xew.evenement;

import java.time.Instant;
import java.util.UUID;

public record Evenement(UUID id, String slug, Etat etat, Fiche fiche, Instant creeLe) {
    public enum Etat { BROUILLON, PUBLIE }
}
