package studio.milk4code.xew.event.service;

import static java.nio.charset.StandardCharsets.UTF_8;

import java.io.IOException;
import java.net.URI;
import java.net.URLDecoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.event.api.EventDetails.Location;

/** Trouve un lieu dans un lien partagé. Les liens courts sont suivis, mais seulement chez Google : le serveur n'ouvre aucune autre adresse. */
@Component
class LocationLinks {
    private static final Pattern LINK = Pattern.compile("https?://\\S+");
    private static final Pattern GOOGLE = Pattern.compile("maps\\.app\\.goo\\.gl|goo\\.gl|((www|maps|consent)\\.)?google\\.(com|sn|fr)");
    private static final String N = "(-?\\d{1,3}\\.\\d+)";
    private static final Pattern YANGO_LAT = Pattern.compile("end-lat=" + N), YANGO_LON = Pattern.compile("end-lon=" + N);
    /** Du plus précis au moins précis : le repère posé d'abord, le centre de la carte en dernier. */
    private static final List<Pattern> SHAPES = List.of(
            Pattern.compile("!3d" + N + "!4d" + N),
            Pattern.compile("[?&](?:q|query|daddr|destination|ll)=(?:loc:)?" + N + ",[\\s+]*" + N),
            Pattern.compile("/(?:search|place|dir/)/?" + N + ",[\\s+]*" + N),
            Pattern.compile("@" + N + "," + N),
            Pattern.compile("^\\s*" + N + "[,\\s]+" + N + "\\s*$"));

    /** Suit une seule redirection. Remplacé dans les tests. */
    interface Follow {
        Optional<String> next(URI address) throws IOException, InterruptedException;
    }

    private final HttpClient http = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).connectTimeout(Duration.ofSeconds(4)).build();

    Optional<Location> find(String shared) {
        return find(shared, this::redirection);
    }

    static Optional<Location> find(String shared, Follow follow) {
        var found = LINK.matcher(shared);
        String text = found.find() ? found.group() : shared;
        try {
            for (int i = 0; i < 6; i++) {
                var location = read(text);
                if (location.isPresent()) return location;
                var address = URI.create(text);
                if (!"https".equals(address.getScheme()) || address.getHost() == null || address.getPort() != -1 || !GOOGLE.matcher(address.getHost()).matches()) return Optional.empty();
                var next = follow.next(address);
                if (next.isEmpty()) return Optional.empty();
                text = address.resolve(next.get()).toString();
            }
        } catch (IOException | IllegalArgumentException e) {
            return Optional.empty();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return Optional.empty();
    }

    private static Optional<Location> read(String link) {
        String clear = decode(link);
        var lat = YANGO_LAT.matcher(clear);
        var lon = YANGO_LON.matcher(clear);
        if (lat.find() && lon.find()) return valid(lat.group(1), lon.group(1));
        return SHAPES.stream().map(s -> s.matcher(clear)).filter(java.util.regex.Matcher::find).findFirst().flatMap(m -> valid(m.group(1), m.group(2)));
    }

    private static Optional<Location> valid(String lat, String lon) {
        double a = Double.parseDouble(lat), b = Double.parseDouble(lon);
        return Math.abs(a) <= 90 && Math.abs(b) <= 180 ? Optional.of(new Location(a, b)) : Optional.empty();
    }

    private static String decode(String link) {
        try {
            return URLDecoder.decode(link, UTF_8);
        } catch (IllegalArgumentException e) {
            return link;
        }
    }

    private Optional<String> redirection(URI address) throws IOException, InterruptedException {
        var request = HttpRequest.newBuilder(address).timeout(Duration.ofSeconds(5)).build();
        // Seule l'adresse suivante compte : la page elle-même n'est jamais lue.
        return http.send(request, _ -> HttpResponse.BodySubscribers.replacing(null)).headers().firstValue("location");
    }
}
