package studio.milk4code.xew.payment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static studio.milk4code.xew.TestApi.read;

import java.io.IOException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.FakeKonekt;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;

/** L'argent envoyé de téléphone à téléphone, et confirmé à la main par l'équipe Xew. */
@IntegrationTest
@TestPropertySource(properties = {"xew.payment.transfer.phone=77 555 00 00", "xew.payment.transfer.name=Xew", "xew.payment.transfer.link=https://pay.example/xew?amount={amount}"})
class OrderFlowTest {
    static FakeKonekt whatsApp;
    @Autowired TestApi api;
    @Autowired JdbcTemplate db;

    @DynamicPropertySource
    static void konekt(DynamicPropertyRegistry properties) throws IOException {
        whatsApp = new FakeKonekt(properties);
    }

    /** Un client qui a dit oui au prix sur le site. */
    private final class Customer {
        final String phone = TestApi.randomPhone();
        final String token;
        final String event;
        final String page;

        Customer() {
            api.askCode(phone);
            token = read(api.login(phone, api.codeReceivedBy(phone)), "$.token");
            event = read(api.call(POST, "/api/v1/events", token, Customers.wedding("[\"SITE\"]")), "$.id");
            assertThat(agree(15_000)).as("un autre prix que celui du serveur").hasStatus(409);
            assertThat(agree(10_000)).hasStatusOk();
            page = "/api/v1/public/payments/" + read(api.call(POST, "/api/v1/events/" + event + "/payment", token, ""), "$.token");
        }

        MvcTestResult agree(int price) {
            return api.call(POST, "/api/v1/events/" + event + "/price", token, "{\"priceXof\":" + price + "}");
        }

        MvcTestResult see() {
            return api.call(GET, page, null, "");
        }

        MvcTestResult announce() {
            return api.call(POST, page + "/transfer", null, "");
        }
    }

    private MvcTestResult team(HttpMethod method, String path, String body) {
        return api.call(method, "/api/v1/admin/orders" + path, IntegrationTest.ADMIN_TOKEN, body);
    }

    private MvcTestResult received(Customer c, int amount) {
        return team(POST, "/" + c.event + "/received", "{\"amountXof\":" + amount + "}");
    }

    private String stateOf(Customer c) {
        return read(team(GET, "", ""), "$[?(@.eventId=='" + c.event + "')].state");
    }

    @Test
    void theTeamConfirmsWhatItSawOnItsAccount() {
        var c = new Customer();
        assertThat(read(c.see(), "$.transfer.phone")).isEqualTo("77 555 00 00");
        assertThat(read(c.see(), "$.transfer.link")).isEqualTo("https://pay.example/xew?amount=10000");
        assertThat(read(c.see(), "$.transfer.reference")).matches("XEW-\\d+");
        assertThat(stateOf(c)).as("rien à vérifier tant que rien n'est envoyé").isEqualTo("[]");

        assertThat(read(c.announce(), "$.transfer.sent")).isEqualTo("true");
        c.announce();
        String reference = read(c.see(), "$.transfer.reference");
        assertThat(whatsApp.sentTo(FakeKonekt.TEAM).stream().filter(m -> m.contains(reference))).as("deux appuis, un seul message").hasSize(1);
        assertThat(read(c.see(), "$.status")).as("dire « j'ai envoyé » ne suffit pas").isEqualTo("TO_PAY");
        assertThat(api.call(POST, "/api/v1/events/" + c.event + "/publish", c.token, "")).hasStatus(402);
        assertThat(stateOf(c)).isEqualTo("[\"TO_CHECK\"]");

        var paid = received(c, 10_000);
        assertThat(paid).hasStatusOk();
        assertThat(read(paid, "$.told")).isEqualTo("true");
        assertThat(read(paid, "$.phone")).isEqualTo(c.phone);
        assertThat(whatsApp.sentTo(c.phone)).last().asString().contains("bien reçu", "/creer?fete=" + c.event);
        assertThat(read(c.see(), "$.status")).isEqualTo("PAID");
        assertThat(received(c, 10_000)).as("une fête ne se paie qu'une fois").hasStatus(409);
        assertThat(api.call(POST, "/api/v1/events/" + c.event + "/publish", c.token, "")).hasStatusOk();
        assertThat(stateOf(c)).isEqualTo("[\"ONLINE\"]");
    }

    @Test
    void moneyThatDidNotArriveCanBeAnnouncedAgain() {
        var c = new Customer();
        c.announce();
        assertThat(team(POST, "/" + c.event + "/not-found", "")).hasStatusOk();
        assertThat(stateOf(c)).isEqualTo("[\"NOT_FOUND\"]");
        assertThat(whatsApp.sentTo(c.phone)).last().asString().contains("ne trouvons pas");
        assertThat(read(c.see(), "$.transfer.notFound")).isEqualTo("true");
        assertThat(read(c.see(), "$.transfer.sent")).isEqualTo("false");
        assertThat(read(c.announce(), "$.transfer.sent")).isEqualTo("true");
        assertThat(stateOf(c)).isEqualTo("[\"TO_CHECK\"]");
    }

    @Test
    void anotherFormulaIsNotPaidWithTheOldMoney() {
        var c = new Customer();
        c.announce();
        assertThat(api.call(PUT, "/api/v1/events/" + c.event, c.token, Customers.wedding("[\"SITE\"],\"memories\":[\"AFTER\"]"))).hasStatusOk();
        assertThat(received(c, 10_000)).hasStatus(409);
        assertThat(c.agree(15_000)).hasStatusOk();
        assertThat(received(c, 10_000)).as("la page de l'équipe montrait l'ancien prix").hasStatus(409);
        assertThat(read(c.see(), "$.transfer.sent")).isEqualTo("false");
    }

    @Test
    void aMessageThatDoesNotLeaveIsSaid() {
        var c = new Customer();
        c.announce();
        whatsApp.answers(502);
        try {
            var paid = received(c, 10_000);
            assertThat(paid).hasStatusOk();
            assertThat(read(paid, "$.told")).isEqualTo("false");
        } finally {
            whatsApp.answers(200);
        }
    }

    @Test
    void anIncompleteSheetHasNoPrice() {
        String token = api.newCustomer();
        String event = read(api.call(POST, "/api/v1/events", token, "{\"type\":\"WEDDING\",\"deliverables\":[\"SITE\"]}"), "$.id");
        assertThat(api.call(POST, "/api/v1/events/" + event + "/price", token, "{\"priceXof\":10000}")).hasStatus(422);
    }

    @Test
    void theReligionOfTheCeremonyIsKeptOnlyWithAWrittenYes() {
        String token = api.newCustomer(), silent = Customers.wedding("[\"SITE\"]").replace("\"religionConsent\":true,", "");
        String event = read(api.call(POST, "/api/v1/events", token, silent), "$.id"), price = "/api/v1/events/" + event + "/price";
        assertThat(api.call(POST, price, token, "{\"priceXof\":10000}")).hasStatus(422);
        assertThat(api.call(PUT, "/api/v1/events/" + event, token, silent.replace("MUSLIM", "OTHER"))).hasStatusOk();
        assertThat(api.call(POST, price, token, "{\"priceXof\":10000}")).as("une cérémonie civile ne dit rien de la religion").hasStatusOk();
    }

    @Test
    void anErasedPartyLeavesOnlyItsPayment() {
        var c = new Customer();
        c.announce();
        assertThat(erase(c)).as("l'argent est en route").hasStatus(409);
        assertThat(received(c, 10_000)).hasStatusOk();
        assertThat(erase(c)).hasStatus(204);
        assertThat(stateOf(c)).isEqualTo("[]");
        assertThat(c.see()).hasStatus(404);
        assertThat(db.queryForObject("SELECT count(*) FROM payments WHERE event_id IS NULL AND paid_xof = 10000 AND token = ?", Integer.class, c.page.substring(c.page.lastIndexOf('/') + 1))).isEqualTo(1);
    }

    private MvcTestResult erase(Customer c) {
        return api.call(DELETE, "/api/v1/events/" + c.event, c.token, "");
    }

    @Test
    void ordersAreForTheTeam() {
        var c = new Customer();
        assertThat(api.call(GET, "/api/v1/admin/orders", c.token, "")).hasStatus(403);
        assertThat(api.call(POST, "/api/v1/admin/orders/" + c.event + "/received", c.token, "{\"amountXof\":10000}")).hasStatus(403);
        assertThat(api.call(POST, "/api/v1/events/" + c.event + "/price", api.newCustomer(), "{\"priceXof\":10000}")).hasStatus(404);
    }
}
