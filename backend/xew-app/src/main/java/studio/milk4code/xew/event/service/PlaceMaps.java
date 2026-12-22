package studio.milk4code.xew.event.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import studio.milk4code.xew.event.api.EventDetails.Location;

/**
 * La carte du lieu, dessinée par Geoapify à partir d'OpenStreetMap et demandée par le serveur : la clé ne va jamais dans l'application.
 * Sans carte, l'écran garde son dessin.
 */
@Component
class PlaceMaps {
    private final RestClient search;
    private final RestClient pictures;
    private final String key;

    PlaceMaps(@Value("${xew.maps.key}") String key, @Value("${xew.maps.search-url}") String searchUrl, @Value("${xew.maps.picture-url}") String pictureUrl) {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build());
        factory.setReadTimeout(Duration.ofSeconds(5));
        this.search = RestClient.builder().requestFactory(factory).baseUrl(searchUrl).build();
        this.pictures = RestClient.builder().requestFactory(factory).baseUrl(pictureUrl).build();
        this.key = key;
    }

    Optional<byte[]> at(Location l) {
        return ask(() -> picture(l, 16));
    }

    /**
     * Le quartier, cherché par son nom au Sénégal, d'abord vers Dakar. Geoapify connaît « Sacre Coeur 3 » mais pas « Sacré-Cœur 3 »,
     * et répond un lieu au hasard, de confiance 0, quand il ne trouve pas : une carte fausse serait pire que le dessin.
     */
    Optional<byte[]> around(String place) {
        return ask(() -> {
            var found = search.get().uri("/v1/geocode/search?text={place}&filter=countrycode:sn&bias=proximity:-17.45,14.72&lang=fr&limit=1&format=json&apiKey={key}",
                    place.replace("œ", "oe").replace("Œ", "Oe").replace('-', ' '), key).retrieve().body(Found.class);
            if (found == null || found.results() == null || found.results().isEmpty()) return null;
            Point p = found.results().getFirst();
            return p.rank() == null || p.rank().confidence() < 0.9 ? null : picture(new Location(p.lat(), p.lon()), 15);
        });
    }

    /** Deux fois les mesures du cadre de l'écran « Lieu ». Avec scaleFactor=2, les mentions obligatoires couvriraient un tiers de la carte. */
    private byte[] picture(Location l, int zoom) {
        String point = l.lon() + "," + l.lat();
        return pictures.get().uri("/v1/staticmap?style=osm-bright&width=652&height=240&format=png&lang=fr&zoom={zoom}&center={center}&marker={marker}&apiKey={key}",
                zoom, "lonlat:" + point, "lonlat:" + point + ";type:material;color:#f28c5a;size:x-large", key).retrieve().body(byte[].class);
    }

    private Optional<byte[]> ask(java.util.function.Supplier<byte[]> map) {
        if (key.isBlank()) return Optional.empty();
        try {
            return Optional.ofNullable(map.get());
        } catch (RestClientException e) {
            // Le message de l'erreur peut contenir l'adresse, donc la clé.
            LoggerFactory.getLogger(getClass()).error("Geoapify ne donne pas la carte ({})", e.getClass().getSimpleName());
            return Optional.empty();
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Found(List<Point> results) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Point(double lat, double lon, Rank rank) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Rank(double confidence) {}
}
