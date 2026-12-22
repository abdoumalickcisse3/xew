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
import studio.milk4code.xew.event.api.EventDetails.Location;

class PlaceMapsTest {
    final List<String> asked = new ArrayList<>();
    HttpServer geoapify;
    PlaceMaps maps;

    @BeforeEach
    void aFakeGeoapify() throws Exception {
        geoapify = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        geoapify.createContext("/v1/geocode/search", exchange -> {
            String query = query(exchange.getRequestURI().getRawQuery());
            byte[] found = (query.contains("Introuvable") ? "{\"results\":[]}" : """
                    {"results":[{"lat":14.7215,"lon":-17.4634,"formatted":"Dakar, Sénégal","rank":{"confidence":%s}}],"query":{"text":"x"}}""".formatted(query.contains("Hasard") ? 0 : 1)).getBytes(UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json; charset=utf-8");
            exchange.sendResponseHeaders(query.contains("Interdit") ? 401 : 200, found.length);
            exchange.getResponseBody().write(found);
            exchange.close();
        });
        geoapify.createContext("/v1/staticmap", exchange -> {
            query(exchange.getRequestURI().getRawQuery());
            exchange.getResponseHeaders().add("Content-Type", "image/png");
            exchange.sendResponseHeaders(200, 5);
            exchange.getResponseBody().write("carte".getBytes(UTF_8));
            exchange.close();
        });
        geoapify.start();
        String url = "http://127.0.0.1:" + geoapify.getAddress().getPort();
        maps = new PlaceMaps("cle", url, url);
    }

    String query(String raw) {
        String query = URLDecoder.decode(raw, UTF_8);
        asked.add(query);
        return query;
    }

    @AfterEach
    void close() {
        geoapify.stop(0);
    }

    @Test
    void theExactPointIsShown() {
        assertThat(maps.at(new Location(14.7547, -17.4731))).contains("carte".getBytes(UTF_8));
        assertThat(asked).singleElement().asString().contains("center=lonlat:-17.4731,14.7547", "marker=lonlat:-17.4731,14.7547;", "color:#f28c5a", "apiKey=cle");
    }

    @Test
    void theNeighbourhoodIsFoundByItsNameInSenegal() {
        assertThat(maps.around("Sacré-Cœur 3 & suite")).contains("carte".getBytes(UTF_8));
        assertThat(asked.get(0)).contains("text=Sacré Coeur 3 & suite&", "filter=countrycode:sn");
        assertThat(asked.get(1)).contains("center=lonlat:-17.4634,14.7215");
    }

    @Test
    void withoutAGoodMapTheScreenKeepsItsDrawing() {
        assertThat(maps.around("Introuvable")).isEmpty();
        assertThat(maps.around("Hasard")).isEmpty();
        assertThat(maps.around("Interdit")).isEmpty();
        assertThat(new PlaceMaps("", "http://127.0.0.1:1", "http://127.0.0.1:1").around("Yoff")).isEmpty();
    }
}
