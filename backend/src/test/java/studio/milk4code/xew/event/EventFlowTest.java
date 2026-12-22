package studio.milk4code.xew.event;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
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
    "xew.admin-token=jeton-de-test-de-vingt-quatre-caracteres",
    "spring.datasource.url=${XEW_DB_URL_TEST:jdbc:postgresql://localhost:5432/xew_test}"
})
@AutoConfigureMockMvc
class EventFlowTest {
    static final String EVENTS = "/api/v1/events";
    static final String DETAILS = """
            {"type":"WEDDING","religion":"MUSLIM","names":["Khady Sarr","Ibrahima Bâ"],"customerRole":"mariée",
             "moments":[{"name":"Mariage","main":true,"date":"%s","time":"17:00","place":"Sacré-Cœur, Dakar"}],
             "deliverables":["SITE"],"memories":["BEFORE"],"wishes":["drone le jour J"],"location":{"lat":14.7215,"lon":-17.4634}}"""
            .formatted(LocalDate.now().plusMonths(2));

    @Autowired MockMvcTester mvc;

    MvcTestResult admin(HttpMethod method, String url, String body) {
        return mvc.method(method).uri(url).header("Authorization", "Bearer jeton-de-test-de-vingt-quatre-caracteres").contentType(APPLICATION_JSON).content(body).exchange();
    }

    MvcTestResult guest(HttpMethod method, String url, String body) {
        return mvc.method(method).uri(url).contentType(APPLICATION_JSON).content(body).exchange();
    }

    static String read(MvcTestResult r, String path) throws Exception {
        return JsonPath.read(r.getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8), path).toString();
    }

    @Test
    void fromTheDetailsToTheGuestReplies() throws Exception {
        var created = admin(POST, EVENTS, DETAILS);
        assertThat(created).hasStatus(201);
        assertThat(read(created, "$.priceXof")).isEqualTo("75000");
        String event = EVENTS + "/" + read(created, "$.id"), slug = read(created, "$.slug"), page = "/api/v1/public/events/" + slug;
        assertThat(slug).matches("khady-ibrahima-[a-z0-9]{8}");

        assertThat(guest(GET, page, "")).as("un brouillon reste invisible").hasStatus(404);
        assertThat(admin(POST, event + "/publish", "")).hasStatusOk();

        var view = guest(GET, page, "");
        assertThat(view).hasStatusOk();
        assertThat(read(view, "$.moments[0].time")).isEqualTo("17:00");
        assertThat(view).bodyText().doesNotContain("drone").doesNotContain("customerRole").doesNotContain("deliverables");

        assertThat(guest(POST, page + "/replies", "{\"name\":\"Awa\",\"attending\":true,\"partySize\":3,\"message\":\"Félicitations\"}")).hasStatus(201);
        assertThat(guest(POST, page + "/replies", "{\"name\":\"Moussa\",\"attending\":false,\"partySize\":4}")).hasStatus(201);
        var refused = guest(POST, page + "/replies", "{\"name\":\"Robot\",\"attending\":true,\"partySize\":500}");
        assertThat(refused).hasStatus(400);
        assertThat(read(refused, "$.errors[0]")).startsWith("partySize");

        var summary = admin(GET, event + "/replies", "");
        assertThat(read(summary, "$.total")).isEqualTo("2");
        assertThat(read(summary, "$.attending")).isEqualTo("1");
        assertThat(read(summary, "$.people")).isEqualTo("3");

        var incomplete = admin(PUT, event, DETAILS.replace("\"17:00\"", "null"));
        assertThat(incomplete).as("un site en ligne reste complet").hasStatus(422);
        assertThat(read(incomplete, "$.detail")).isEqualTo("Il manque : time");
        assertThat(admin(PUT, event, DETAILS.replace("17:00", "16:30"))).hasStatusOk();
        assertThat(read(guest(GET, page, ""), "$.moments[0].time")).isEqualTo("16:30");
    }

    @Test
    void theBackOfficeIsClosed() {
        assertThat(guest(GET, EVENTS, "")).hasStatus(401);
        assertThat(guest(POST, EVENTS, DETAILS)).hasStatus(401);
        assertThat(guest(GET, "/api/v1/public/../events", "")).hasStatus4xxClientError();
        assertThat(guest(GET, "/actuator/health", "")).hasStatusOk();
    }

    @Test
    void wrongDetailsAreRejected() {
        assertThat(admin(POST, EVENTS, DETAILS.replaceAll("\"date\":\"[^\"]+\"", "\"date\":\"2020-01-01\""))).hasStatus(422);
        assertThat(admin(POST, EVENTS, DETAILS.replace("MUSLIM", "UNKNOWN"))).hasStatus(400);
        assertThat(admin(POST, EVENTS, DETAILS.replace("\"customerRole\"", "\"unknown\""))).hasStatus(400);
        assertThat(admin(POST, EVENTS, DETAILS.replace("\"wishes\"", "\"photos\":[\"javascript:alert(1)\"],\"wishes\""))).hasStatus(400);
        assertThat(admin(GET, EVENTS + "/pas-un-id", "")).hasStatus(400);
        assertThat(admin(GET, "/api/v1/inconnu", "")).hasStatus(404);
    }
}
