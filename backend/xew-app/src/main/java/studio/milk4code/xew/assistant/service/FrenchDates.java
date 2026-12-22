package studio.milk4code.xew.assistant.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/** Les dates telles que l'agent les prononce. Le jour de la semaine vient d'ici : l'IA se trompe quand elle le calcule. */
final class FrenchDates {
    private static final DateTimeFormatter FULL = DateTimeFormatter.ofPattern("EEEE d MMMM yyyy", Locale.FRENCH);

    private FrenchDates() {}

    static String full(LocalDate date) {
        return FULL.format(date);
    }

    static String spoken(LocalTime time) {
        return "à " + time.getHour() + " heures" + (time.getMinute() == 0 ? "" : " " + time.getMinute());
    }
}
