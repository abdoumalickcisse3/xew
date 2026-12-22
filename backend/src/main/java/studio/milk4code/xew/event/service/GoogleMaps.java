package studio.milk4code.xew.event.service;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Locale;
import java.util.Optional;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import studio.milk4code.xew.event.EventDetails.Location;

/** La carte du lieu, demandée à Google par le serveur : la clé ne va jamais dans l'application. Sans carte, l'écran garde son dessin. */
@Component
class GoogleMaps {
    private final RestClient http;
    private final String key;

    GoogleMaps(@Value("${xew.maps.google-key}") String key, @Value("${xew.maps.url}") String url) {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build());
        factory.setReadTimeout(Duration.ofSeconds(5));
        this.http = RestClient.builder().requestFactory(factory).baseUrl(url).build();
        this.key = key;
    }

    Optional<byte[]> at(Location l) {
        return picture(String.format(Locale.ROOT, "%.6f,%.6f", l.lat(), l.lon()), 16);
    }

    /** Google cherche le lieu par son nom. */
    Optional<byte[]> around(String place) {
        return picture(place.replace('|', ' ') + ", Sénégal", 14);
    }

    private Optional<byte[]> picture(String where, int zoom) {
        if (key.isBlank()) return Optional.empty();
        try {
            // Les mesures du cadre dans l'écran « Lieu ». `scale=2` : deux fois plus de points, pour un écran de téléphone.
            var r = http.get().uri("/maps/api/staticmap?size=326x120&scale=2&language=fr&region=sn&zoom={zoom}&markers={marker}&key={key}", zoom, "color:0xF28C5A|" + where, key)
                    .retrieve().toEntity(byte[].class);
            // Un lieu introuvable donne quand même une image, d'un autre endroit, avec cet avertissement.
            if (r.getHeaders().containsHeader("X-Staticmap-API-Warning")) return Optional.empty();
            return Optional.ofNullable(r.getBody());
        } catch (RestClientException e) {
            // Le message de l'erreur peut contenir l'adresse, donc la clé.
            LoggerFactory.getLogger(getClass()).error("Google Maps ne donne pas la carte ({})", e.getClass().getSimpleName());
            return Optional.empty();
        }
    }
}
