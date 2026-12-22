package studio.milk4code.xew.event.service;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import studio.milk4code.xew.event.EventDetails.Location;

class GoogleMapsTest {
    final List<String> asked = new ArrayList<>();
    HttpServer google;
    GoogleMaps maps;

    @BeforeEach
    void aFakeGoogle() throws Exception {
        google = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        google.createContext("/maps/api/staticmap", exchange -> {
            String query = URLDecoder.decode(exchange.getRequestURI().getRawQuery(), UTF_8);
            asked.add(query);
            if (query.contains("Introuvable")) exchange.getResponseHeaders().add("X-Staticmap-API-Warning", "Error geocoding");
            exchange.sendResponseHeaders(query.contains("Interdit") ? 403 : 200, 5);
            exchange.getResponseBody().write("carte".getBytes(UTF_8));
            exchange.close();
        });
        google.start();
        maps = new GoogleMaps("cle", "http://127.0.0.1:" + google.getAddress().getPort());
    }

    @AfterEach
    void close() {
        google.stop(0);
    }

    @Test
    void theExactPointOrTheNeighbourhoodIsShown() {
        assertThat(maps.at(new Location(14.7547, -17.4731))).contains("carte".getBytes(UTF_8));
        assertThat(maps.around("Sacré-Cœur 3 & suite|x")).isPresent();
        assertThat(asked.get(0)).contains("markers=color:0xF28C5A|14.754700,-17.473100").contains("key=cle");
        assertThat(asked.get(1)).contains("markers=color:0xF28C5A|Sacré-Cœur 3 & suite x, Sénégal");
    }

    @Test
    void withoutAGoodMapTheScreenKeepsItsDrawing() {
        assertThat(maps.around("Introuvable")).isEmpty();
        assertThat(maps.around("Interdit")).isEmpty();
        assertThat(new GoogleMaps("", "http://127.0.0.1:1").around("Yoff")).isEmpty();
    }
}
