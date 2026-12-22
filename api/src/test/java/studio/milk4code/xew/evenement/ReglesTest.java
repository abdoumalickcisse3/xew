package studio.milk4code.xew.evenement;

import static org.assertj.core.api.Assertions.assertThat;
import static studio.milk4code.xew.evenement.Fiche.Livrable.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;
import studio.milk4code.xew.evenement.Fiche.*;

class ReglesTest {
    static final LocalDate AUJOURDHUI = LocalDate.of(2026, 12, 21);

    static Fiche fiche(Set<Livrable> livrables, Set<Souvenir> souvenirs, Moment... moments) {
        return new Fiche(Type.MARIAGE, Religion.MUSULMAN, List.of("Khady Sarr", "Ibrahima Ba"), null, List.of(moments), livrables, souvenirs, null, null, null);
    }

    static Moment mariage(LocalDate date, LocalTime heure, String lieu) {
        return new Moment("Mariage", true, date, heure, lieu, null);
    }

    @Test
    void lesPrixSontCeuxValides() {
        assertThat(Regles.tarif(fiche(Set.of(AFFICHE), Set.of()))).isEqualTo(15_000);
        assertThat(Regles.tarif(fiche(Set.of(AFFICHE, VIDEO_ANNONCE), Set.of()))).isEqualTo(25_000);
        assertThat(Regles.tarif(fiche(Set.of(AFFICHE, VIDEO_ANNONCE, PDF_INVITES), Set.of()))).isEqualTo(35_000);
        assertThat(Regles.tarif(fiche(Set.of(SITE, AFFICHE), Set.of()))).isEqualTo(60_000);
        assertThat(Regles.tarif(fiche(Set.of(SITE), Set.of(Souvenir.AVANT)))).isEqualTo(75_000);
    }

    @Test
    void uneVideoSeuleNaPasBesoinDuLieu() {
        var sansLieu = mariage(LocalDate.of(2027, 2, 20), null, null);
        assertThat(Regles.manque(fiche(Set.of(VIDEO_ANNONCE), Set.of(), sansLieu))).isEmpty();
        assertThat(Regles.manque(fiche(Set.of(PDF_INVITES), Set.of(), sansLieu))).containsExactly("heure", "lieu");
    }

    @Test
    void unMariageDemandeDeuxNomsEtLaReligion() {
        var f = new Fiche(Type.MARIAGE, null, List.of("Khady"), null, null, null, null, null, null, null);
        assertThat(Regles.manque(f)).containsExactly("noms", "religion", "date", "livrables");
    }

    @Test
    void uneDatePasseeOuDeuxMomentsPrincipauxSontRefuses() {
        var hier = mariage(AUJOURDHUI.minusDays(1), null, null);
        var demain = mariage(AUJOURDHUI.plusDays(1), null, null);
        assertThat(Regles.erreurs(fiche(Set.of(SITE), Set.of(), hier), AUJOURDHUI)).hasSize(1);
        assertThat(Regles.erreurs(fiche(Set.of(SITE), Set.of(), demain, demain), AUJOURDHUI)).hasSize(1);
        assertThat(Regles.erreurs(fiche(Set.of(SITE), Set.of(), demain), AUJOURDHUI)).isEmpty();
    }

    @Test
    void lesSouvenirsVontAvecLeSite() {
        assertThat(Regles.erreurs(fiche(Set.of(AFFICHE), Set.of(Souvenir.APRES)), AUJOURDHUI)).hasSize(1);
    }
}
