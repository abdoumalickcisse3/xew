package studio.milk4code.xew;

import static java.nio.charset.StandardCharsets.UTF_8;

import com.jayway.jsonpath.JsonPath;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.test.context.DynamicPropertyRegistry;

/** Garde les messages WhatsApp au lieu de les envoyer. */
public final class FakeKonekt {
    public static final String TEAM = "+221770000000";
    private final List<String[]> messages = new CopyOnWriteArrayList<>();
    private volatile int answer = 200;

    public FakeKonekt(DynamicPropertyRegistry properties) throws IOException {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/send", exchange -> {
            String body = new String(exchange.getRequestBody().readAllBytes(), UTF_8);
            if (answer == 200) messages.add(new String[] {"+" + JsonPath.read(body, "$.phone"), JsonPath.read(body, "$.message")});
            exchange.sendResponseHeaders(answer, -1);
            exchange.close();
        });
        server.start();
        properties.add("xew.whatsapp.konekt-url", () -> "http://127.0.0.1:" + server.getAddress().getPort());
        properties.add("xew.whatsapp.konekt-secret", () -> "secret-konekt");
        properties.add("xew.team-phone", () -> TEAM);
    }

    public void answers(int status) {
        answer = status;
    }

    public List<String> sentTo(String phone) {
        return messages.stream().filter(m -> m[0].equals(phone)).map(m -> m[1]).toList();
    }
}
