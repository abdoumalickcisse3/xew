package studio.milk4code.xew.event.service;

import static studio.milk4code.xew.event.api.EventDetails.Deliverable.SITE;
import static studio.milk4code.xew.event.api.EventDetails.Deliverable.VIDEO;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.api.EventDetails.Memory;
import studio.milk4code.xew.event.api.EventDetails.Moment;
import studio.milk4code.xew.event.api.EventDetails.Type;

/** Ce que le code décide à la place de l'IA : ce qui manque, ce qui est faux, combien ça coûte. */
final class EventRules {
    private static final int GUEST_DAYS = 7;

    private EventRules() {}

    /** Champs encore nécessaires pour créer ce que le client a demandé. */
    static List<String> missing(EventDetails d) {
        var missing = new ArrayList<String>();
        var main = d.mainMoment();
        if (d.type() == null) missing.add("type");
        if (d.names().size() < (d.type() == Type.WEDDING ? 2 : 1)) missing.add("names");
        if ((d.type() == Type.WEDDING || d.type() == Type.BAPTISM) && d.religion() == null) missing.add("religion");
        if (main.map(Moment::date).isEmpty()) missing.add("date");
        if (d.deliverables().isEmpty()) missing.add("deliverables");
        // Une vidéo d'annonce seule peut partir sans l'heure ni le lieu.
        if (d.deliverables().stream().anyMatch(l -> l != VIDEO)) {
            if (main.map(Moment::time).isEmpty()) missing.add("time");
            if (main.map(Moment::place).filter(p -> !p.isBlank()).isEmpty()) missing.add("place");
        }
        return missing;
    }

    static List<String> errors(EventDetails d, LocalDate today) {
        var errors = new ArrayList<String>();
        if (!d.moments().isEmpty() && d.moments().stream().filter(Moment::main).count() != 1) errors.add("Il faut exactement un moment principal");
        for (var m : d.moments()) if (m.date() != null && m.date().isBefore(today)) errors.add(m.name() + " : cette date est déjà passée");
        if (!d.memories().isEmpty() && !d.deliverables().contains(SITE)) errors.add("Les souvenirs demandent le site complet");
        return errors;
    }

    /** Avant, pendant ou après la fête. Elle commence le jour du moment principal et finit avec le dernier moment. */
    static Memory phase(EventDetails d, LocalDate today) {
        var start = d.mainMoment().map(Moment::date).orElse(null);
        if (start == null || today.isBefore(start)) return Memory.BEFORE;
        return today.isAfter(lastDay(d, start)) ? Memory.AFTER : Memory.DURING;
    }

    /** Les invités ajoutent photos et mots pendant la fête, et une semaine après. */
    static boolean openToGuests(EventDetails d, LocalDate today) {
        return !d.memories().isEmpty() && phase(d, today) != Memory.BEFORE
                && !today.isAfter(lastDay(d, d.mainMoment().orElseThrow().date()).plusDays(GUEST_DAYS));
    }

    private static LocalDate lastDay(EventDetails d, LocalDate start) {
        return d.moments().stream().map(Moment::date).filter(day -> day != null && day.isAfter(start)).max(LocalDate::compareTo).orElse(start);
    }

    /** Une position ne vaut que pour le lieu où elle a été prise : si le lieu change, elle tombe. */
    static EventDetails forgetOldLocation(EventDetails before, EventDetails now) {
        boolean moved = !before.mainMoment().map(Moment::place).equals(now.mainMoment().map(Moment::place));
        return moved && now.location() != null && now.location().equals(before.location()) ? now.at(null) : now;
    }

    static boolean sameFormula(EventDetails a, EventDetails b) {
        return a.deliverables().equals(b.deliverables()) && a.memories().equals(b.memories());
    }

    /** Prix en FCFA validés par Milky le 21/12/2026. Le site comprend la vidéo, l'affiche et le PDF. */
    static int priceXof(EventDetails d) {
        if (d.deliverables().contains(SITE)) return d.memories().isEmpty() ? 60_000 : 75_000;
        return switch (d.deliverables().size()) {
            case 0 -> 0;
            case 1 -> 15_000;
            case 2 -> 25_000;
            default -> 35_000;
        };
    }
}
