package studio.milk4code.xew.evenement;

import static org.springframework.http.HttpStatus.CREATED;
import static org.springframework.http.HttpStatus.NOT_FOUND;
import static org.springframework.http.HttpStatus.TOO_MANY_REQUESTS;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Ouvert à tous : ne renvoie que ce que les invités voient, jamais le reste de la fiche. */
@RestController
@RequestMapping("/api/public/evenements/{slug}")
class PageInvites {
    record Vue(String slug, Fiche.Type type, Fiche.Religion religion, List<String> noms, List<Fiche.Moment> moments, Fiche.Position position, List<String> photos) {}

    record Envoi(@NotBlank @Size(max = 80) String nom, @NotNull Boolean present, @Min(1) @Max(10) int personnes, @Size(max = 500) String message) {}

    static final int REPONSES_MAXIMUM = 3000;
    private final Evenements evenements;

    PageInvites(Evenements evenements) {
        this.evenements = evenements;
    }

    @GetMapping
    Vue voir(@PathVariable String slug) {
        var e = trouver(slug);
        var f = e.fiche();
        return new Vue(e.slug(), f.type(), f.religion(), f.noms(), f.moments(), f.position(), f.photos());
    }

    @PostMapping("/reponses")
    @ResponseStatus(CREATED)
    void repondre(@PathVariable String slug, @Valid @RequestBody Envoi envoi) {
        var reponse = new Reponse(envoi.nom().strip(), envoi.present(), envoi.present() ? envoi.personnes() : 0, envoi.message() == null ? "" : envoi.message().strip(), null);
        if (!evenements.repondre(trouver(slug).id(), reponse, REPONSES_MAXIMUM)) throw new ResponseStatusException(TOO_MANY_REQUESTS, "Trop de réponses");
    }

    private Evenement trouver(String slug) {
        return evenements.publie(slug).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Fête introuvable"));
    }
}
