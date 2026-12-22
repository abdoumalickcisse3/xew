package studio.milk4code.xew.evenement;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;

import com.jayway.jsonpath.JsonPath;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** Parcours complet sur une vraie base PostgreSQL. */
@SpringBootTest(properties = {
    "xew.jeton-admin=jeton-de-test-de-vingt-quatre-caracteres",
    "spring.datasource.url=${XEW_DB_URL_TEST:jdbc:postgresql://localhost:5432/xew_test}"
})
@AutoConfigureMockMvc
class ParcoursTest {
    static final String FICHE = """
            {"type":"MARIAGE","religion":"MUSULMAN","noms":["Khady Sarr","Ibrahima Bâ"],"role":"mariée",
             "moments":[{"nom":"Mariage","principal":true,"date":"%s","heure":"17:00","lieu":"Sacré-Cœur, Dakar"}],
             "livrables":["SITE"],"souvenirs":["AVANT"],"details":["drone le jour J"],"position":{"lat":14.7215,"lon":-17.4634}}"""
            .formatted(LocalDate.now().plusMonths(2));

    @Autowired MockMvcTester mvc;

    MvcTestResult admin(HttpMethod methode, String url, String corps) {
        return mvc.method(methode).uri(url).header("Authorization", "Bearer jeton-de-test-de-vingt-quatre-caracteres").contentType(APPLICATION_JSON).content(corps).exchange();
    }

    MvcTestResult invite(HttpMethod methode, String url, String corps) {
        return mvc.method(methode).uri(url).contentType(APPLICATION_JSON).content(corps).exchange();
    }

    static String lire(MvcTestResult r, String chemin) throws Exception {
        return JsonPath.read(r.getResponse().getContentAsString(), chemin).toString();
    }

    @Test
    void deLaFicheAuxReponsesDesInvites() throws Exception {
        var cree = admin(HttpMethod.POST, "/api/evenements", FICHE);
        assertThat(cree).hasStatus(201);
        assertThat(lire(cree, "$.tarif")).isEqualTo("75000");
        String id = lire(cree, "$.evenement.id"), slug = lire(cree, "$.evenement.slug"), page = "/api/public/evenements/" + slug;
        assertThat(slug).matches("khady-ibrahima-[a-z0-9]{8}");

        assertThat(invite(HttpMethod.GET, page, "")).as("un brouillon reste invisible").hasStatus(404);
        assertThat(admin(HttpMethod.POST, "/api/evenements/" + id + "/publication", "")).hasStatusOk();

        var vue = invite(HttpMethod.GET, page, "");
        assertThat(vue).hasStatusOk();
        assertThat(lire(vue, "$.moments[0].heure")).isEqualTo("17:00");
        assertThat(vue).bodyText().doesNotContain("drone").doesNotContain("role").doesNotContain(id);

        assertThat(invite(HttpMethod.POST, page + "/reponses", "{\"nom\":\"Awa\",\"present\":true,\"personnes\":3,\"message\":\"Félicitations\"}")).hasStatus(201);
        assertThat(invite(HttpMethod.POST, page + "/reponses", "{\"nom\":\"Moussa\",\"present\":false,\"personnes\":4}")).hasStatus(201);
        assertThat(invite(HttpMethod.POST, page + "/reponses", "{\"nom\":\"Robot\",\"present\":true,\"personnes\":500}")).hasStatus(400);

        var bilan = admin(HttpMethod.GET, "/api/evenements/" + id + "/reponses", "");
        assertThat(lire(bilan, "$.reponses")).isEqualTo("2");
        assertThat(lire(bilan, "$.presents")).isEqualTo("1");
        assertThat(lire(bilan, "$.personnes")).isEqualTo("3");

        assertThat(admin(HttpMethod.PUT, "/api/evenements/" + id, FICHE.replace("\"17:00\"", "null"))).as("un site en ligne reste complet").hasStatus(422);
        assertThat(admin(HttpMethod.PUT, "/api/evenements/" + id, FICHE.replace("17:00", "16:30"))).hasStatusOk();
        assertThat(lire(invite(HttpMethod.GET, page, ""), "$.moments[0].heure")).isEqualTo("16:30");
    }

    @Test
    void leBackOfficeEstFerme() {
        assertThat(invite(HttpMethod.GET, "/api/evenements", "")).hasStatus(401);
        assertThat(invite(HttpMethod.POST, "/api/evenements", FICHE)).hasStatus(401);
        assertThat(invite(HttpMethod.GET, "/api/public/../evenements", "")).hasStatus4xxClientError();
        assertThat(invite(HttpMethod.GET, "/actuator/health", "")).hasStatusOk();
    }

    @Test
    void uneFicheFausseEstRefusee() {
        assertThat(admin(HttpMethod.POST, "/api/evenements", FICHE.replaceAll("\"date\":\"[^\"]+\"", "\"date\":\"2020-01-01\""))).hasStatus(422);
        assertThat(admin(HttpMethod.POST, "/api/evenements", FICHE.replace("MUSULMAN", "INCONNUE"))).hasStatus(400);
        assertThat(admin(HttpMethod.POST, "/api/evenements", FICHE.replace("\"role\"", "\"inconnu\""))).hasStatus(400);
        assertThat(admin(HttpMethod.POST, "/api/evenements", FICHE.replace("\"details\"", "\"photos\":[\"javascript:alert(1)\"],\"details\""))).hasStatus(400);
    }
}
