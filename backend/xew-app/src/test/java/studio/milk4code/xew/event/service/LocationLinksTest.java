package studio.milk4code.xew.event.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import studio.milk4code.xew.event.api.EventDetails.Location;

class LocationLinksTest {
    static final Location YOFF = new Location(14.7547, -17.4731);

    static Optional<Location> alone(String link) {
        return LocationLinks.find(link, _ -> Optional.empty());
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "https://www.google.com/maps/place/Yoff/@14.1,-17.1,15z/data=!3m1!4b1!4m6!3m5!1s0x0!8m2!3d14.7547!4d-17.4731",
        "https://maps.google.com/?q=14.7547,-17.4731", "https://www.google.com/maps/search/14.7547,+-17.4731?entry=tts", "https://www.google.com/maps?q=14.7547%2C-17.4731",
        "https://yango.com/adj/yango?end-lon=-17.4731&end-lat=14.7547", "Regarde ici https://www.google.com/maps/@14.7547,-17.4731,17z", "14.7547, -17.4731"})
    void aSharedPlaceIsRead(String link) {
        assertThat(alone(link)).contains(YOFF);
    }

    @Test
    void aShortLinkIsFollowedOnlyAtGoogle() {
        var asked = new ArrayList<String>();
        var next = Map.of("https://maps.app.goo.gl/abc", "https://www.google.com/maps/place/Yoff", "https://www.google.com/maps/place/Yoff", "/maps?q=14.7547,-17.4731", "https://goo.gl/piege", "https://169.254.169.254/secret");
        assertThat(LocationLinks.find("https://maps.app.goo.gl/abc", a -> Optional.ofNullable(next.get(a.toString())))).contains(YOFF);
        assertThat(LocationLinks.find("https://goo.gl/piege", a -> { asked.add(a.getHost()); return Optional.ofNullable(next.get(a.toString())); })).isEmpty();
        assertThat(asked).as("l'adresse interne n'est jamais appelée").containsExactly("goo.gl");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "près de la mosquée", "http://localhost:8080/", "https://google.com.pirate.sn/x", "https://google.com@127.0.0.1/", "https://www.google.com:8443/", "https://maps.google.com/?q=98.7,-17.4", "https://["})
    void anythingElseIsRefused(String link) {
        assertThat(LocationLinks.find(link, a -> { if (!a.getHost().equals("maps.google.com")) throw new AssertionError(a); return Optional.empty(); })).isEmpty();
    }
}
