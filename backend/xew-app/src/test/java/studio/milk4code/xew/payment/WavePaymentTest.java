package studio.milk4code.xew.payment;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.POST;
import static studio.milk4code.xew.TestApi.read;

import com.jayway.jsonpath.JsonPath;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;
import studio.milk4code.xew.common.security.Secrets;
import studio.milk4code.xew.event.api.EventSheets;
import studio.milk4code.xew.payment.service.PaymentService;

/** Notre côté de l'API Checkout, face à un serveur qui répond comme la documentation de Wave. */
@IntegrationTest
@TestPropertySource(properties = {"xew.payment.wave.api-key=cle-inventee", "xew.payment.wave.webhook-secret=" + WavePaymentTest.SECRET, "xew.web-url=https://xew.test"})
class WavePaymentTest {
    static final String SECRET = "secret-invente";
    static final HttpServer WAVE = wave();
    static final List<String> requests = new CopyOnWriteArrayList<>();
    static volatile String session, amount, checkout, payment;
    static volatile int answer;

    @Autowired TestApi api;
    @Autowired EventSheets events;
    @Autowired MockMvcTester mvc;
    @Autowired JdbcClient db;
    @Autowired PaymentService payments;

    static HttpServer wave() {
        try {
            var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            server.createContext("/v1/checkout/sessions", x -> {
                String body = new String(x.getRequestBody().readAllBytes(), UTF_8);
                requests.add(x.getRequestMethod() + " " + x.getRequestURI() + " " + x.getRequestHeaders().getFirst("Authorization") + " " + body);
                if (x.getRequestURI().getPath().endsWith("/expire")) checkout = "expired";
                byte[] json = """
                        {"id":"%s","amount":"%s","currency":"XOF","checkout_status":"%s","payment_status":"%s","transaction_id":"TCN4Y4ZC3FM",
                         "business_name":"Xew","wave_launch_url":"https://pay.wave.com/c/%s","when_expires":"%s"}""".formatted(session, amount, checkout, payment, session, Instant.now().plusSeconds(1800)).getBytes(UTF_8);
                x.getResponseHeaders().add("Content-Type", "application/json");
                x.sendResponseHeaders(answer, json.length);
                x.getResponseBody().write(json);
                x.close();
            });
            server.start();
            return server;
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @DynamicPropertySource
    static void address(DynamicPropertyRegistry r) {
        r.add("xew.payment.wave.url", () -> "http://127.0.0.1:" + WAVE.getAddress().getPort());
    }

    @AfterAll
    static void stop() {
        WAVE.stop(0);
    }

    @BeforeEach
    void open() {
        requests.clear();
        session = "cos-" + UUID.randomUUID();
        amount = "60000";
        checkout = "open";
        payment = "processing";
        answer = 200;
    }

    static String message() {
        return "{\"id\":\"EV_1\",\"type\":\"checkout.session.completed\",\"data\":{\"id\":\"%s\",\"payment_status\":\"succeeded\"}}".formatted(session);
    }

    MvcTestResult announce(String body, String header) {
        return mvc.post().uri("/api/v1/webhooks/wave").contentType(MediaType.APPLICATION_JSON).content(body).header("Wave-Signature", header).exchange();
    }

    static String sign(String body, Instant at) {
        return "t=%d,v1=ancienne,v1=%s".formatted(at.getEpochSecond(), Secrets.hmac(SECRET, at.getEpochSecond() + body));
    }

    MvcTestResult announce() {
        return announce(message(), sign(message(), Instant.now()));
    }

    @Test
    void wavePaysFromEndToEnd() {
        var c = Customers.whoAccepted(api, events);
        var started = c.choose("WAVE");
        assertThat(read(started, "$.methods")).as("sans contrat, Orange Money n'est pas proposé").isEqualTo("[\"WAVE\"]");
        assertThat(read(started, "$.attempt.launchUrl")).isEqualTo("https://pay.wave.com/c/" + session);
        String sent = requests.getFirst();
        assertThat(sent).startsWith("POST /v1/checkout/sessions Bearer cle-inventee ");
        String body = sent.substring(sent.indexOf('{'));
        assertThat(JsonPath.<String>read(body, "$.amount")).isEqualTo("60000");
        assertThat(JsonPath.<String>read(body, "$.currency")).isEqualTo("XOF");
        assertThat(JsonPath.<String>read(body, "$.success_url")).startsWith("https://xew.test/payer/");

        assertThat(announce()).as("un message signé, mais Wave dit que rien n'est payé").hasStatusOk();
        assertThat(c.paidXof()).isEqualTo("null");

        checkout = "complete";
        payment = "succeeded";
        assertThat(announce()).hasStatusOk();
        assertThat(announce()).as("le même message peut revenir").hasStatusOk();
        assertThat(c.paidXof()).isEqualTo("60000");
        assertThat(read(c.see(), "$.status")).isEqualTo("PAID");
    }

    @Test
    void aFalseMessageIsRefused() {
        Customers.whoAccepted(api, events).choose("WAVE");
        int before = requests.size();
        var now = Instant.now();
        for (String header : new String[] {"", "t=1,v1=", "v1=abc", "t=abc,v1=abc", sign(message() + " ", now), sign(message(), now.minusSeconds(600)), "t=%d,v1=%s".formatted(now.getEpochSecond(), Secrets.hmac("autre", now.getEpochSecond() + message()))}) {
            assertThat(announce(message(), header)).as(header).hasStatus(401);
        }
        assertThat(api.call(POST, "/api/v1/webhooks/wave", null, message())).hasStatus(401);
        assertThat(requests).hasSize(before);
    }

    @Test
    void whenWaveIsSilentWeAskAgainLater() {
        var c = Customers.whoAccepted(api, events);
        answer = 500;
        assertThat(c.choose("WAVE")).hasStatus(503);
        answer = 200;
        assertThat(c.choose("WAVE")).as("on peut réessayer tout de suite").hasStatusOk();
        payment = "succeeded";
        answer = 500;
        assertThat(announce()).as("Wave renverra son message").hasStatus(503);
        assertThat(c.paidXof()).isEqualTo("null");
        answer = 200;
        assertThat(announce()).hasStatusOk();
        assertThat(c.paidXof()).isEqualTo("60000");
    }

    @Test
    void aLostMessageIsCaughtUp() {
        var c = Customers.whoAccepted(api, events);
        c.choose("WAVE");
        payment = "succeeded";
        payments.recheck();
        assertThat(c.paidXof()).as("pas encore : Wave a le temps de prévenir").isEqualTo("null");
        db.sql("UPDATE payment_attempts SET created_at = created_at - interval '3 minutes' WHERE provider_id = ?").param(session).update();
        payments.recheck();
        assertThat(c.paidXof()).isEqualTo("60000");
    }

    @Test
    void anotherAmountIsNeverAccepted() {
        var c = Customers.whoAccepted(api, events);
        c.choose("WAVE");
        amount = "100";
        payment = "succeeded";
        assertThat(announce()).hasStatusOk();
        assertThat(c.paidXof()).isEqualTo("null");
        assertThat(db.sql("SELECT status FROM payment_attempts WHERE provider_id = ?").param(session).query(String.class).single()).isEqualTo("REVIEW");
    }

    @Test
    void anExpiredPaymentCanStartAgain() {
        var c = Customers.whoAccepted(api, events);
        c.choose("WAVE");
        checkout = "expired";
        assertThat(read(c.check(), "$.attempt")).isEqualTo("null");
        session = "cos-" + UUID.randomUUID();
        checkout = "open";
        assertThat(read(c.choose("WAVE"), "$.attempt.launchUrl")).endsWith(session);
    }
}
