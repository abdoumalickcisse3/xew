package studio.milk4code.xew.payment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static studio.milk4code.xew.TestApi.read;

import java.time.LocalDate;
import java.util.UUID;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.TestApi;
import studio.milk4code.xew.event.api.EventSheets;
import studio.milk4code.xew.identity.api.CurrentUser;

/** Un client dont le prix est accepté, et sa page de paiement. */
record Customers(TestApi api, String token, String eventId, String page) {
    static String wedding(String deliverables) {
        return """
                {"type":"WEDDING","religion":"MUSLIM","religionConsent":true,"names":["Khady Sarr","Ibrahima Bâ"],
                 "moments":[{"name":"Mariage","main":true,"date":"%s","time":"17:00","place":"Yoff"}],"deliverables":%s}""".formatted(LocalDate.now().plusMonths(2), deliverables);
    }

    static Customers whoAccepted(TestApi api, EventSheets events) {
        String token = api.newCustomer();
        String event = read(api.call(POST, "/api/v1/events", token, wedding("[\"SITE\"]")), "$.id");
        assertThat(api.call(POST, "/api/v1/events/" + event + "/payment", token, "")).as("pas de paiement avant l'accord").hasStatus(409);
        events.acceptPrice(CurrentUser.XEW_TEAM, UUID.fromString(event), 10_000);
        var link = api.call(POST, "/api/v1/events/" + event + "/payment", token, "");
        assertThat(link).hasStatusOk();
        return new Customers(api, token, event, "/api/v1/public/payments/" + read(link, "$.token"));
    }

    MvcTestResult see() {
        return visitor(GET, "", "");
    }

    MvcTestResult choose(String method) {
        return visitor(POST, "/attempts", "{\"method\":\"%s\"}".formatted(method));
    }

    MvcTestResult check() {
        return visitor(POST, "/check", "");
    }

    /** La page de paiement ne reçoit jamais de jeton : la personne n'est pas connectée dans son navigateur. */
    private MvcTestResult visitor(HttpMethod method, String path, String body) {
        return api.call(method, page + path, null, body);
    }

    MvcTestResult changeFormula(String deliverables) {
        return api.call(PUT, "/api/v1/events/" + eventId, token, wedding(deliverables));
    }

    MvcTestResult publish() {
        return api.call(POST, "/api/v1/events/" + eventId + "/publish", token, "");
    }

    String paidXof() {
        return read(api.call(GET, "/api/v1/events/" + eventId, token, ""), "$.paidXof");
    }
}
