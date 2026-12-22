package studio.milk4code.xew.evenement;

import static org.springframework.http.HttpStatus.CREATED;
import static org.springframework.http.HttpStatus.NOT_FOUND;
import static org.springframework.http.HttpStatus.UNPROCESSABLE_CONTENT;

import jakarta.validation.Valid;
import java.security.SecureRandom;
import java.text.Normalizer;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import studio.milk4code.xew.evenement.Evenement.Etat;

@RestController
@RequestMapping("/api/evenements")
class BackOffice {
    record Vue(Evenement evenement, List<String> manque, int tarif) {}

    record Bilan(long reponses, long presents, int personnes, List<Reponse> details) {}

    private static final SecureRandom HASARD = new SecureRandom();
    private final Evenements evenements;
    private final Clock horloge;

    BackOffice(Evenements evenements, Clock horloge) {
        this.evenements = evenements;
        this.horloge = horloge;
    }

    @GetMapping
    List<Vue> tous() {
        return evenements.tous().stream().map(BackOffice::vue).toList();
    }

    @PostMapping
    @ResponseStatus(CREATED)
    Vue creer(@Valid @RequestBody Fiche fiche) {
        verifier(fiche);
        var id = UUID.randomUUID();
        evenements.creer(id, slug(fiche), fiche);
        return vue(trouver(id));
    }

    @GetMapping("/{id}")
    Vue un(@PathVariable UUID id) {
        return vue(trouver(id));
    }

    @PutMapping("/{id}")
    Vue modifier(@PathVariable UUID id, @Valid @RequestBody Fiche fiche) {
        var avant = trouver(id);
        verifier(fiche);
        // Un site en ligne ne doit jamais devenir incomplet.
        if (avant.etat() == Etat.PUBLIE) verifierPublication(fiche);
        evenements.modifier(id, fiche);
        return vue(trouver(id));
    }

    @PostMapping("/{id}/publication")
    Vue publier(@PathVariable UUID id) {
        var fiche = trouver(id).fiche();
        verifier(fiche);
        verifierPublication(fiche);
        evenements.changerEtat(id, Etat.PUBLIE);
        return vue(trouver(id));
    }

    @GetMapping("/{id}/reponses")
    Bilan reponses(@PathVariable UUID id) {
        var details = evenements.reponses(trouver(id).id());
        return new Bilan(details.size(), details.stream().filter(Reponse::present).count(), details.stream().mapToInt(Reponse::personnes).sum(), details);
    }

    private Evenement trouver(UUID id) {
        return evenements.parId(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Fête introuvable"));
    }

    private void verifier(Fiche fiche) {
        refuserSi(Regles.erreurs(fiche, LocalDate.now(horloge)));
    }

    private static void verifierPublication(Fiche fiche) {
        var erreurs = new ArrayList<String>();
        var manque = Regles.manque(fiche);
        if (!manque.isEmpty()) erreurs.add("Il manque : " + String.join(", ", manque));
        if (!fiche.livrables().contains(Fiche.Livrable.SITE)) erreurs.add("Le client n'a pas pris le site");
        if (fiche.type() != Fiche.Type.MARIAGE) erreurs.add("Il n'y a pas encore de modèle pour ce type de fête");
        refuserSi(erreurs);
    }

    private static void refuserSi(List<String> erreurs) {
        if (!erreurs.isEmpty()) throw new ResponseStatusException(UNPROCESSABLE_CONTENT, String.join(". ", erreurs));
    }

    private static Vue vue(Evenement e) {
        return new Vue(e, Regles.manque(e.fiche()), Regles.tarif(e.fiche()));
    }

    /** Adresse lisible, avec une fin au hasard pour qu'on ne devine pas celle des autres fêtes. */
    private static String slug(Fiche fiche) {
        String noms = fiche.noms().stream().map(n -> n.strip().split("\\s+")[0]).collect(Collectors.joining("-"));
        String propre = Normalizer.normalize(noms, Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        String fin = HASARD.ints(8, 0, 32).mapToObj(i -> "abcdefghijkmnpqrstuvwxyz23456789".substring(i, i + 1)).collect(Collectors.joining());
        return (propre.isEmpty() ? "fete" : propre) + "-" + fin;
    }
}
