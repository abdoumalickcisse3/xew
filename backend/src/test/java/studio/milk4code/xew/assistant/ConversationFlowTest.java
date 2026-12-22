package studio.milk4code.xew.assistant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PATCH;
import static org.springframework.http.HttpMethod.POST;
import static studio.milk4code.xew.TestApi.read;

import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;
import studio.milk4code.xew.assistant.service.LiveTokens;
import studio.milk4code.xew.event.EventSheets;

@IntegrationTest
class ConversationFlowTest {
    static final String URL = "/api/v1/conversations";
    static final LocalDate DAY = LocalDate.now().plusMonths(2);

    @Autowired TestApi api;
    @Autowired EventSheets events;
    @MockitoBean LiveTokens tokens;
    String customer;

    @BeforeEach
    void connect() {
        when(tokens.create(any())).thenReturn("auth_tokens/essai");
        customer = api.newCustomer();
    }

    String start(String body) {
        var started = api.call(POST, URL, customer, body);
        assertThat(started).hasStatus(201);
        return read(started, "$.state.id");
    }

    MvcTestResult tool(String id, String name, String args) {
        return api.call(POST, URL + "/" + id + "/tools", customer, "{\"name\":\"%s\",\"args\":%s}".formatted(name, args));
    }

    static String moment(LocalDate date) {
        return "[{\"nom\":\"mariage\",\"principal\":true,\"date\":\"%s\",\"heure\":\"17:30\",\"lieu\":\"Yoff\",\"repere\":\"près de la mosquée\"}]".formatted(date);
    }

    static String wedding(String deliverables) {
        return "{\"type\":\"mariage\",\"religion\":\"musulman\",\"noms\":[\"Khady Sarr\",\"Ibrahima Ba\"],\"moments\":%s,\"livrables\":%s}".formatted(moment(DAY), deliverables);
    }

    @SuppressWarnings("unchecked")
    String lastInstructions() {
        ArgumentCaptor<Map<String, Object>> setup = ArgumentCaptor.captor();
        Mockito.verify(tokens, Mockito.atLeastOnce()).create(setup.capture());
        return setup.getValue().get("systemInstruction").toString();
    }

    @Test
    void theServerHoldsThePriceAndTheAgreement() {
        String id = start("{}");
        assertThat(read(tool(id, "accepter_tarif", "{}"), "$.response.erreur")).contains("valider_fiche");

        var filled = tool(id, "remplir_fiche", wedding("[\"site\"]"));
        assertThat(read(filled, "$.response.manque")).isEqualTo("[]");
        assertThat(read(filled, "$.response.a_proposer")).contains("souvenirs");
        assertThat(read(filled, "$.response.a_dire[0]")).contains(String.valueOf(DAY.getYear())).contains("à 17 heures 30").contains("Yoff");
        assertThat(read(tool(id, "remplir_fiche", "{\"souvenirs\":[]}"), "$.response.a_proposer")).isEqualTo("[]");

        var quoted = tool(id, "valider_fiche", "{\"moments\":%s}".formatted(moment(DAY)));
        assertThat(read(quoted, "$.response.tarif_a_dire")).isEqualTo("60 000 FCFA");
        assertThat(read(tool(id, "accepter_tarif", "{}"), "$.state.accepted")).isEqualTo("true");
        assertThat(read(api.call(GET, "/api/v1/events", customer, ""), "$[0].acceptedXof")).isEqualTo("60000");

        var changed = tool(id, "remplir_fiche", "{\"souvenirs\":[\"apres\"]}");
        assertThat(read(changed, "$.response.attention")).contains("tarif a changé");
        assertThat(read(changed, "$.state.accepted")).as("l'accord portait sur l'ancien prix").isEqualTo("false");
        assertThat(read(changed, "$.state.event.acceptedXof")).isEqualTo("null");
        assertThat(read(tool(id, "valider_fiche", "{}"), "$.response.tarif_a_dire")).isEqualTo("75 000 FCFA");
        assertThat(read(api.call(GET, "/api/v1/events", customer, ""), "$[0].priceXof")).isEqualTo("75000");
    }

    @Test
    void aMistakeOfTheAgentNeverDamagesTheSheet() {
        String id = start("{}");
        tool(id, "remplir_fiche", wedding("[\"video_annonce\"]"));
        for (String wrong : new String[] {
            "{\"moments\":%s}".formatted(moment(LocalDate.now().minusDays(1))), "{\"moments\":[{\"nom\":\"mariage\",\"principal\":true}]}", "{\"moments\":[{\"nom\":\"henné\",\"principal\":false,\"date\":\"%s\"}]}".formatted(DAY),
            "{\"moments\":[{\"nom\":\"mariage\",\"principal\":true,\"date\":\"samedi\"}]}", "{\"type\":\"concert\"}", "{\"livrables\":\"tout\"}", "{\"noms\":[\"A\",\"B\",\"C\"]}"}) {
            var refused = tool(id, "remplir_fiche", wrong);
            assertThat(refused).hasStatusOk();
            assertThat(read(refused, "$.response.erreur")).as(wrong).isNotBlank();
            assertThat(read(refused, "$.state.event.details.moments[0].date")).isEqualTo(DAY.toString());
        }
        assertThat(read(tool(id, "supprimer_tout", "{}"), "$.response.erreur")).isEqualTo("Action inconnue");
    }

    @Test
    void aPaidFormulaIsNotSoldTwice() {
        String id = start("{}");
        String event = read(tool(id, "remplir_fiche", wedding("[\"affiche\"]")), "$.state.event.id");
        events.markPaid(java.util.UUID.fromString(event), 15_000);
        assertThat(read(tool(id, "remplir_fiche", "{\"livrables\":[\"site\"]}"), "$.response.erreur")).contains("déjà payée");
        var checked = tool(id, "valider_fiche", "{}");
        assertThat(read(checked, "$.response.paiement")).contains("Déjà payé");
        assertThat(read(checked, "$.response.a_demander")).as("le lieu exact et les photos viennent après le paiement").contains("position", "photos");
        assertThat(checked).bodyText().doesNotContain("tarif_a_dire");
        assertThat(read(tool(id, "accepter_tarif", "{}"), "$.response.resultat")).isEqualTo("ok");
    }

    @Test
    void whatThePersonDoesNotKnowYetDoesNotBlockThePrice() {
        String id = start("{}");
        tool(id, "remplir_fiche", "{\"type\":\"anniversaire\",\"noms\":[\"Awa\"],\"livrables\":[\"affiche\"]}");
        assertThat(read(tool(id, "valider_fiche", "{}"), "$.response.erreur")).contains("date").contains("lieu");
        tool(id, "remplir_fiche", "{\"a_preciser\":[\"date\",\"heure\",\"lieu\",\"livrables\"]}");
        assertThat(read(tool(id, "valider_fiche", "{}"), "$.response.tarif_a_dire")).isEqualTo("15 000 FCFA");
    }

    @Test
    void aConversationResumesWithWhatIsKnown() {
        String id = start("{}");
        assertThat(lastInstructions()).contains("tu ne connais pas encore son prénom").doesNotContain("{personne}").doesNotContain("{debut}").doesNotContain("{aujourdhui}").doesNotContain("${");
        String event = read(tool(id, "remplir_fiche", "{\"prenom\":\"Aïssatou\",\"type\":\"Baptême\",\"noms\":[\"Modou\"]}"), "$.state.event.id");

        assertThat(api.call(POST, URL + "/" + id + "/connections", customer, "")).hasStatus(201);
        assertThat(lastInstructions()).contains("Elle s'appelle Aïssatou").contains("Vous avez déjà commencé").contains("Modou");
        start("{\"eventId\":\"%s\"}".formatted(event));
        assertThat(lastInstructions()).contains("Modou");
    }

    @Test
    void theAgentSpeaksTheChosenLanguage() {
        start("{}");
        assertThat(lastInstructions()).contains("tu parles wolof").doesNotContain("{langue}");
        assertThat(api.call(PATCH, "/api/v1/me", customer, "{\"language\":\"FR\"}")).hasStatusOk();
        start("{}");
        assertThat(lastInstructions()).contains("Tu parles français").doesNotContain("tu parles wolof");
    }

    @Test
    void aConversationBelongsToOnePerson() {
        String id = start("{}");
        String event = read(tool(id, "remplir_fiche", "{\"type\":\"bapteme\"}"), "$.state.event.id");
        customer = api.newCustomer();
        assertThat(tool(id, "remplir_fiche", "{\"type\":\"mariage\"}")).hasStatus(404);
        assertThat(api.call(POST, URL + "/" + id + "/connections", customer, "")).hasStatus(404);
        assertThat(api.call(POST, URL, customer, "{\"eventId\":\"%s\"}".formatted(event))).hasStatus(404);
        assertThat(api.call(POST, URL, null, "{}")).hasStatus(401);
        assertThat(api.call(POST, URL, IntegrationTest.ADMIN_TOKEN, "{}")).hasStatus(403);
    }

    @Test
    void oneDayHasALimit() {
        for (int i = 0; i < 15; i++) start("{}");
        assertThat(api.call(POST, URL, customer, "{}")).hasStatus(429);
    }
}
