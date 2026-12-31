package studio.milk4code.xew.event;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static studio.milk4code.xew.TestApi.read;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;

@IntegrationTest
class EventFlowTest {
    static final String EVENTS = "/api/v1/events";
    static final String DETAILS = """
            {"type":"WEDDING","religion":"MUSLIM","names":["Khady Sarr","Ibrahima Bâ"],"customerRole":"mariée",
             "moments":[{"name":"Mariage","main":true,"date":"%s","time":"17:00","place":"Sacré-Cœur, Dakar"}],
             "deliverables":["SITE"],"memories":["BEFORE"],"wishes":["drone le jour J"],"location":{"lat":14.7215,"lon":-17.4634}}"""
            .formatted(LocalDate.now().plusMonths(2));

    @Autowired TestApi api;

    MvcTestResult admin(HttpMethod method, String url, String body) {
        return api.call(method, url, IntegrationTest.ADMIN_TOKEN, body);
    }

    MvcTestResult guest(HttpMethod method, String url, String body) {
        return api.call(method, url, null, body);
    }

    @Test
    void fromTheDetailsToTheGuestReplies() {
        var created = admin(POST, EVENTS, DETAILS);
        assertThat(created).hasStatus(201);
        assertThat(read(created, "$.priceXof")).isEqualTo("15000");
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
    void theSecretNameNeverReachesTheGuestsBeforeTheParentsSayIt() {
        String baptism = DETAILS.replace("WEDDING", "BAPTISM").replace("[\"Khady Sarr\",\"Ibrahima Bâ\"]", "[\"Mariama\"]")
                .replace("\"customerRole\"", "\"baby\":{\"gender\":\"GIRL\",\"parents\":[\"Awa Diop\",\"Modou Fall\"],\"sponsors\":[],\"secret\":%s},\"customerRole\"");
        var created = admin(POST, EVENTS, baptism.formatted(false));
        assertThat(read(created, "$.slug")).startsWith("mariama-");
        String event = EVENTS + "/" + read(created, "$.id");
        String slug = read(admin(PUT, event, baptism.formatted(true)), "$.slug"), page = "/api/v1/public/events/" + slug;
        assertThat(slug).as("l'adresse ne trahit pas le prénom").matches("awa-modou-[a-z0-9]{8}");
        assertThat(admin(POST, event + "/publish", "")).hasStatusOk();
        assertThat(guest(GET, page, "")).hasStatusOk().bodyText().contains("Awa Diop").doesNotContainIgnoringCase("mariama");

        assertThat(admin(POST, event + "/reveal", "{\"names\":[]}")).hasStatus(400);
        assertThat(api.call(POST, event + "/reveal", api.newCustomer(), "{\"names\":[\"Mariama\"]}")).hasStatus(404);
        assertThat(admin(POST, event + "/reveal", "{\"names\":[\"Mariama Sira\"]}")).hasStatusOk();
        assertThat(read(guest(GET, page, ""), "$.names[0]")).isEqualTo("Mariama Sira");
        assertThat(admin(POST, event + "/reveal", "{\"names\":[\"Autre\"]}")).hasStatus(422);
    }

    @Test
    void aHiddenAgeStaysHiddenAndParentsAnswerForTheirChildren() {
        String birthday = DETAILS.replace("WEDDING", "BIRTHDAY").replace("\"religion\":\"MUSLIM\",", "").replace("[\"Khady Sarr\",\"Ibrahima Bâ\"]", "[\"Modou\"]")
                .replace("\"customerRole\"", "\"birthday\":{\"age\":87,\"hideAge\":true,\"child\":true,\"host\":\"PARENTS\",\"hosts\":[\"Awa Diop\"],\"pickup\":\"18:30\",\"parentsStay\":true,\"allergies\":true},\"customerRole\"");
        var created = admin(POST, EVENTS, birthday);
        assertThat(created).hasStatus(201);
        String event = EVENTS + "/" + read(created, "$.id"), page = "/api/v1/public/events/" + read(created, "$.slug");
        assertThat(admin(POST, event + "/publish", "")).hasStatusOk();
        var view = guest(GET, page, "");
        assertThat(read(view, "$.birthday.pickup")).isEqualTo("18:30");
        assertThat(view).bodyText().doesNotContain("\"age\":87");

        assertThat(guest(POST, page + "/replies", "{\"name\":\"Fatou\",\"attending\":true,\"partySize\":3,\"children\":2,\"allergies\":\"arachide\"}")).hasStatus(201);
        var summary = admin(GET, event + "/replies", "");
        assertThat(read(summary, "$.people")).isEqualTo("3");
        assertThat(read(summary, "$.children")).isEqualTo("2");
        assertThat(read(summary, "$.replies[0].allergies")).isEqualTo("arachide");
    }

    @Test
    void aCustomerOnlySeesTheirOwnEvents() {
        String awa = api.newCustomer(), moussa = api.newCustomer();
        String event = EVENTS + "/" + read(api.call(POST, EVENTS, awa, DETAILS), "$.id");

        assertThat(api.call(GET, event, awa, "")).hasStatusOk();
        assertThat(read(api.call(GET, EVENTS, awa, ""), "$.length()")).isEqualTo("1");
        assertThat(read(api.call(GET, EVENTS, moussa, ""), "$.length()")).isEqualTo("0");
        assertThat(api.call(GET, event, moussa, "")).hasStatus(404);
        assertThat(api.call(PUT, event, moussa, DETAILS)).hasStatus(404);
        assertThat(api.call(POST, event + "/publish", moussa, "")).hasStatus(404);
        assertThat(api.call(GET, event + "/replies", moussa, "")).hasStatus(404);
        assertThat(admin(GET, event, "")).as("l'équipe Xew peut aider").hasStatusOk();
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
        assertThat(admin(GET, EVENTS + "/pas-un-id", "")).hasStatus(400);
        assertThat(admin(GET, "/api/v1/inconnu", "")).hasStatus(404);
    }
}
