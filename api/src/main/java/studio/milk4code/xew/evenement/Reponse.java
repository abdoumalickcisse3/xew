package studio.milk4code.xew.evenement;

import java.time.Instant;

public record Reponse(String nom, boolean present, int personnes, String message, Instant recueLe) {}
