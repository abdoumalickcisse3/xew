package studio.milk4code.xew.identity;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.assertThat;
import static studio.milk4code.xew.TestApi.randomPhone;
import static studio.milk4code.xew.TestApi.read;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.regex.Pattern;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;

/** Le code part par WhatsApp : un faux Konekt garde ce qu'il reçoit. */
@IntegrationTest
class WhatsAppLoginTest {
    static HttpServer konekt;
    static volatile int answer = 200;
    static volatile String secret;
    static volatile String message;

    @Autowired TestApi api;

    @DynamicPropertySource
    static void aFakeKonekt(DynamicPropertyRegistry properties) throws IOException {
        konekt = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        konekt.createContext("/send", exchange -> {
            secret = exchange.getRequestHeaders().getFirst("X-WA-SECRET");
            message = new String(exchange.getRequestBody().readAllBytes(), UTF_8);
            exchange.sendResponseHeaders(answer, -1);
            exchange.close();
        });
        konekt.start();
        properties.add("xew.login.sender", () -> "whatsapp");
        properties.add("xew.whatsapp.konekt-url", () -> "http://127.0.0.1:" + konekt.getAddress().getPort());
        properties.add("xew.whatsapp.konekt-secret", () -> "secret-konekt");
    }

    @AfterAll
    static void close() {
        konekt.stop(0);
    }

    @Test
    void theCodeArrivesOnWhatsAppAndOpensTheAccount() {
        String phone = randomPhone();
        assertThat(api.askCode(phone)).hasStatus2xxSuccessful();
        assertThat(secret).isEqualTo("secret-konekt");
        assertThat(message).contains("\"phone\":\"" + phone.substring(1) + "\"");
        var code = Pattern.compile("\\*(\\d{4})\\*").matcher(message);
        assertThat(code.find()).isTrue();
        assertThat(read(api.login(phone, code.group(1)), "$.token")).hasSize(43);
    }

    @Test
    void aMessageThatDoesNotLeaveCanBeRetriedAtOnce() {
        String phone = randomPhone();
        answer = 502;
        assertThat(api.askCode(phone)).hasStatus(503);
        answer = 200;
        assertThat(api.askCode(phone)).as("pas de minute d'attente pour un code jamais parti").hasStatus2xxSuccessful();
    }
}
