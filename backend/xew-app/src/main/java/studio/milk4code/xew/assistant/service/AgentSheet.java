package studio.milk4code.xew.assistant.service;

import java.text.Normalizer;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Consumer;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.api.EventDetails.Deliverable;
import studio.milk4code.xew.event.api.EventDetails.Memory;
import studio.milk4code.xew.event.api.EventDetails.Moment;
import studio.milk4code.xew.event.api.EventDetails.Religion;
import studio.milk4code.xew.event.api.EventDetails.Style;
import studio.milk4code.xew.event.api.EventDetails.Type;

/** Traduit entre les mots de l'agent, en français, et la fiche. Ce qui est illisible est signalé, jamais deviné. */
final class AgentSheet {
    static final EventDetails EMPTY = new EventDetails(null, null, null, null, null, null, null, null, null, null);
    private static final Map<String, Type> TYPES = Map.of("mariage", Type.WEDDING, "bapteme", Type.BAPTISM, "anniversaire", Type.BIRTHDAY, "autre", Type.OTHER);
    private static final Map<String, Religion> RELIGIONS = Map.of("musulman", Religion.MUSLIM, "chretien", Religion.CHRISTIAN, "autre", Religion.OTHER);
    private static final Map<String, Deliverable> DELIVERABLES = Map.of("video_annonce", Deliverable.VIDEO, "affiche", Deliverable.POSTER, "pdf_invites", Deliverable.GUEST_PDF, "site", Deliverable.SITE);
    private static final Map<String, Memory> MEMORIES = Map.of("avant", Memory.BEFORE, "pendant", Memory.DURING, "apres", Memory.AFTER);
    private static final Map<String, Style> STYLES = Map.of("bismillah_or", Style.BISMILLAH_OR, "teranga_vert", Style.TERANGA_VERT, "nuit_doree", Style.NUIT_DOREE,
            "alliance_rose", Style.ALLIANCE_ROSE, "corniche_bleue", Style.CORNICHE_BLEUE, "studio_blanc", Style.STUDIO_BLANC, "portes_bordeaux", Style.PORTES_BORDEAUX,
            "enveloppe_lumiere", Style.ENVELOPPE_LUMIERE, "noeud_emeraude", Style.NOEUD_EMERAUDE, "portail_bougainvilliers", Style.PORTAIL_BOUGAINVILLIERS);
    private static final Map<Deliverable, String> SPOKEN = Map.of(Deliverable.VIDEO, "la vidéo d'annonce", Deliverable.POSTER, "l'affiche", Deliverable.GUEST_PDF, "le PDF pour les invités",
            Deliverable.SITE, "le site complet, avec la vidéo, l'affiche et le PDF");
    /** Champs manquants, du nom de la fiche au mot de l'agent. */
    static final Map<String, String> FIELDS = Map.of("type", "type", "names", "noms", "religion", "religion", "date", "date", "deliverables", "livrables", "time", "heure", "place", "lieu");

    private AgentSheet() {}

    /** Ajoute à la fiche ce que l'agent a compris. Un champ absent ou vide ne change rien. */
    static EventDetails merge(EventDetails d, Map<String, Object> args, List<String> errors) {
        var deliverables = args.containsKey("livrables") ? values(args.get("livrables"), DELIVERABLES, errors) : d.deliverables();
        var memories = args.containsKey("souvenirs") ? values(args.get("souvenirs"), MEMORIES, errors) : d.memories();
        // Sans le site, il n'y a pas d'endroit où garder les souvenirs.
        if (!deliverables.contains(Deliverable.SITE)) memories = Set.of();
        var names = texts(args.get("noms"));
        var wishes = texts(args.get("details"));
        String role = text(args.get("role"));
        return new EventDetails(
                value(args.get("type"), TYPES, d.type(), errors), value(args.get("religion"), RELIGIONS, d.religion(), errors),
                names.isEmpty() ? d.names() : names, role == null ? d.customerRole() : role,
                args.containsKey("moments") ? moments(d.moments(), args.get("moments"), errors) : d.moments(),
                deliverables, memories, wishes.isEmpty() ? d.wishes() : wishes, d.location(), value(args.get("style"), STYLES, d.style(), errors));
    }

    static Map<String, Object> describe(EventDetails d) {
        var sheet = new LinkedHashMap<String, Object>();
        put(sheet, "type", word(TYPES, d.type()));
        put(sheet, "religion", word(RELIGIONS, d.religion()));
        put(sheet, "noms", d.names());
        put(sheet, "role", d.customerRole());
        put(sheet, "moments", d.moments().stream().map(AgentSheet::describe).toList());
        put(sheet, "livrables", d.deliverables().stream().map(v -> word(DELIVERABLES, v)).sorted().toList());
        put(sheet, "souvenirs", d.memories().stream().map(v -> word(MEMORIES, v)).sorted().toList());
        put(sheet, "details", d.wishes());
        put(sheet, "style", word(STYLES, d.style()));
        return sheet;
    }

    /** « mariage : samedi 20 février 2027, à 17 heures, Sacré-Cœur » */
    static List<String> toSay(EventDetails d) {
        return d.moments().stream().map(m -> m.name() + " : " + Stream.of(
                        m.date() == null ? null : FrenchDates.full(m.date()), m.time() == null ? null : FrenchDates.spoken(m.time()), m.place(), m.landmark())
                .filter(Objects::nonNull).collect(Collectors.joining(", "))).toList();
    }

    static String included(EventDetails d) {
        return d.deliverables().contains(Deliverable.SITE)
                ? SPOKEN.get(Deliverable.SITE) + (d.memories().isEmpty() ? "" : ", et les souvenirs")
                : d.deliverables().stream().sorted().map(SPOKEN::get).collect(Collectors.joining(", "));
    }

    static List<String> texts(Object value) {
        return value instanceof Collection<?> c ? c.stream().map(AgentSheet::text).filter(Objects::nonNull).distinct().toList() : text(value) == null ? List.of() : List.of(text(value));
    }

    static String text(Object value) {
        return value instanceof String s && !s.isBlank() ? s.strip() : null;
    }

    private static Map<String, Object> describe(Moment m) {
        var moment = new LinkedHashMap<String, Object>();
        put(moment, "nom", m.name());
        put(moment, "principal", m.main());
        put(moment, "date", m.date() == null ? null : m.date().toString());
        put(moment, "heure", m.time() == null ? null : m.time().toString());
        put(moment, "lieu", m.place());
        put(moment, "repere", m.landmark());
        return moment;
    }

    private static List<Moment> moments(List<Moment> before, Object value, List<String> errors) {
        var moments = new ArrayList<Moment>();
        if (value instanceof Collection<?> list) for (var item : list) if (item instanceof Map<?, ?> m) {
            String name = text(m.get("nom"));
            if (name == null) {
                errors.add("Chaque moment doit avoir un nom.");
                continue;
            }
            moments.add(new Moment(name, Boolean.TRUE.equals(m.get("principal")),
                    parse(text(m.get("date")), LocalDate::parse, () -> errors.add("Date illisible pour " + name + ", écris-la AAAA-MM-JJ.")),
                    parse(text(m.get("heure")), LocalTime::parse, () -> errors.add("Heure illisible pour " + name + ", écris-la HH:MM.")),
                    text(m.get("lieu")), text(m.get("repere"))));
        }
        // L'agent oublie parfois une date en ajoutant un moment.
        if (before.stream().anyMatch(m -> m.main() && m.date() != null) && moments.stream().allMatch(m -> m.date() == null)) errors.add("Garde les dates déjà connues.");
        return moments;
    }

    private static <T> T parse(String text, java.util.function.Function<String, T> parser, Runnable unreadable) {
        if (text == null) return null;
        try {
            return parser.apply(text);
        } catch (DateTimeException e) {
            unreadable.run();
            return null;
        }
    }

    private static <T> T value(Object word, Map<String, T> words, T before, List<String> errors) {
        if (text(word) == null) return before;
        T known = words.get(plain(text(word)));
        if (known == null) unknown(word, errors::add);
        return known == null ? before : known;
    }

    private static <T> Set<T> values(Object value, Map<String, T> words, List<String> errors) {
        var known = new LinkedHashSet<T>();
        for (String word : texts(value)) if (words.containsKey(plain(word))) known.add(words.get(plain(word))); else unknown(word, errors::add);
        return known;
    }

    /** L'agent écrit parfois « baptême » au lieu de « bapteme ». */
    private static String plain(String word) {
        return Normalizer.normalize(word, Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT);
    }

    private static void unknown(Object word, Consumer<String> errors) {
        errors.accept("Valeur inconnue : " + word + ".");
    }

    private static <T> String word(Map<String, T> words, T value) {
        return words.entrySet().stream().filter(e -> e.getValue() == value).map(Map.Entry::getKey).findFirst().orElse(null);
    }

    private static void put(Map<String, Object> map, String key, Object value) {
        if (value != null && !(value instanceof Collection<?> c && c.isEmpty())) map.put(key, value);
    }
}
