package studio.milk4code.xew.evenement;

import static studio.milk4code.xew.evenement.Fiche.Livrable.SITE;
import static studio.milk4code.xew.evenement.Fiche.Livrable.VIDEO_ANNONCE;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import studio.milk4code.xew.evenement.Fiche.Moment;
import studio.milk4code.xew.evenement.Fiche.Type;

/** Ce que le code décide à la place de l'IA : ce qui manque, ce qui est faux, combien ça coûte. */
final class Regles {
    private Regles() {}

    /** Champs encore nécessaires pour créer ce que le client a demandé. */
    static List<String> manque(Fiche f) {
        var manque = new ArrayList<String>();
        var moment = f.principal();
        if (f.type() == null) manque.add("type");
        if (f.noms().size() < (f.type() == Type.MARIAGE ? 2 : 1)) manque.add("noms");
        if ((f.type() == Type.MARIAGE || f.type() == Type.BAPTEME) && f.religion() == null) manque.add("religion");
        if (moment.map(Moment::date).isEmpty()) manque.add("date");
        if (f.livrables().isEmpty()) manque.add("livrables");
        // Une vidéo d'annonce seule peut partir sans l'heure ni le lieu.
        if (f.livrables().stream().anyMatch(l -> l != VIDEO_ANNONCE)) {
            if (moment.map(Moment::heure).isEmpty()) manque.add("heure");
            if (moment.map(Moment::lieu).filter(l -> !l.isBlank()).isEmpty()) manque.add("lieu");
        }
        return manque;
    }

    static List<String> erreurs(Fiche f, LocalDate aujourdhui) {
        var erreurs = new ArrayList<String>();
        if (!f.moments().isEmpty() && f.moments().stream().filter(Moment::principal).count() != 1)
            erreurs.add("Il faut exactement un moment principal");
        for (var m : f.moments())
            if (m.date() != null && m.date().isBefore(aujourdhui)) erreurs.add(m.nom() + " : cette date est déjà passée");
        if (!f.souvenirs().isEmpty() && !f.livrables().contains(SITE)) erreurs.add("Les souvenirs demandent le site complet");
        return erreurs;
    }

    /** Prix en FCFA validés par Milky le 21/12/2026. Le site comprend la vidéo, l'affiche et le PDF. */
    static int tarif(Fiche f) {
        if (f.livrables().contains(SITE)) return f.souvenirs().isEmpty() ? 60_000 : 75_000;
        return switch (f.livrables().size()) {
            case 0 -> 0;
            case 1 -> 15_000;
            case 2 -> 25_000;
            default -> 35_000;
        };
    }
}
