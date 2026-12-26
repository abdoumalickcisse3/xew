package studio.milk4code.xew.payment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static studio.milk4code.xew.TestApi.read;

import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;
import studio.milk4code.xew.event.api.EventSheets;

/** Le parcours d'un paiement, avec le faux opérateur. */
@IntegrationTest
@TestPropertySource(properties = "xew.payment.simulator=true")
class PaymentFlowTest {
    @Autowired TestApi api;
    @Autowired EventSheets events;
    @Autowired JdbcClient db;

    void payAtOperator(MvcTestResult started) {
        String url = read(started, "$.attempt.launchUrl");
        assertThat(api.call(POST, "/api/v1/public/simulator/" + url.substring(url.lastIndexOf('/') + 1) + "/pay", null, "")).hasStatusOk();
    }

    @Test
    void theOperatorDecidesThatItIsPaid() {
        var c = Customers.whoAccepted(api, events);
        var page = c.see();
        assertThat(read(page, "$.status")).isEqualTo("TO_PAY");
        assertThat(read(page, "$.amountXof")).isEqualTo("10000");
        assertThat(read(page, "$.methods")).isEqualTo("[\"WAVE\",\"ORANGE_MONEY\"]");
        assertThat(page).bodyText().doesNotContain("Khady").doesNotContain("Yoff");
        assertThat(c.publish()).as("rien ne se publie sans payer").hasStatus(402);

        var started = c.choose("WAVE");
        assertThat(read(c.check(), "$.status")).as("dire « j'ai payé » ne suffit pas").isEqualTo("TO_PAY");
        assertThat(c.paidXof()).isEqualTo("null");

        payAtOperator(started);
        assertThat(read(c.check(), "$.status")).isEqualTo("PAID");
        assertThat(c.paidXof()).isEqualTo("10000");
        assertThat(read(c.choose("WAVE"), "$.status")).as("on ne paie pas deux fois").isEqualTo("PAID");
        assertThat(c.publish()).hasStatusOk();
    }

    @Test
    void changingOperatorClosesTheFirstPayment() {
        var c = Customers.whoAccepted(api, events);
        var wave = c.choose("WAVE");
        assertThat(read(c.choose("WAVE"), "$.attempt.launchUrl")).as("le même passage se reprend").isEqualTo(read(wave, "$.attempt.launchUrl"));
        var orange = c.choose("ORANGE_MONEY");
        assertThat(read(orange, "$.attempt.method")).isEqualTo("ORANGE_MONEY");
        payAtOperator(wave);
        assertThat(read(c.check(), "$.status")).as("l'ancien passage est fermé").isEqualTo("TO_PAY");
        payAtOperator(orange);
        assertThat(read(c.check(), "$.status")).isEqualTo("PAID");
    }

    @Test
    void payingThenChangingOperatorIsSeen() {
        var c = Customers.whoAccepted(api, events);
        payAtOperator(c.choose("WAVE"));
        assertThat(read(c.choose("ORANGE_MONEY"), "$.status")).isEqualTo("PAID");
    }

    @Test
    void anotherPriceNeedsAnotherAgreement() {
        var c = Customers.whoAccepted(api, events);
        assertThat(c.changeFormula("[\"POSTER\"]")).hasStatusOk();
        assertThat(read(c.see(), "$.status")).isEqualTo("NOT_AGREED");
        assertThat(c.choose("WAVE")).hasStatus(409);
    }

    @Test
    void aPaidFormulaDoesNotGrowForFree() {
        var c = Customers.whoAccepted(api, events);
        payAtOperator(c.choose("ORANGE_MONEY"));
        c.check();
        var withMemories = Customers.wedding("[\"SITE\"],\"memories\":[\"AFTER\"]");
        assertThat(api.call(org.springframework.http.HttpMethod.PUT, "/api/v1/events/" + c.eventId(), c.token(), withMemories)).hasStatus(422);
        assertThat(c.changeFormula("[\"SITE\"],\"wishes\":[\"beaucoup de fleurs\"]")).as("le reste se corrige encore").hasStatusOk();
    }

    @Test
    void twoTapsAtOnceOpenOnePayment() {
        var c = Customers.whoAccepted(api, events);
        assertThat(IntStream.range(0, 8).parallel().mapToObj(_ -> c.choose("WAVE").getResponse().getStatus()).toList()).allMatch(s -> s == 200 || s == 409).contains(200);
        assertThat(db.sql("SELECT count(*) FROM payment_attempts a JOIN payments p ON p.id = a.payment_id WHERE p.event_id = ?::uuid").param(c.eventId()).query(Integer.class).single()).isEqualTo(1);
    }

    @Test
    void aPaymentBelongsToItsOwner() {
        var c = Customers.whoAccepted(api, events);
        assertThat(api.call(POST, "/api/v1/events/" + c.eventId() + "/payment", api.newCustomer(), "")).hasStatus(404);
        assertThat(api.call(POST, "/api/v1/events/" + c.eventId() + "/payment", null, "")).hasStatus(401);
        assertThat(api.call(GET, "/api/v1/public/payments/inconnu", null, "")).hasStatus(404);
    }
}
