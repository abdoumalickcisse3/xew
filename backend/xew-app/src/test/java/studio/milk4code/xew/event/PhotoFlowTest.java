package studio.milk4code.xew.event;

import static java.nio.charset.StandardCharsets.ISO_8859_1;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static studio.milk4code.xew.TestApi.read;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;
import studio.milk4code.xew.event.api.EventSheets;

/** Après le paiement : le lieu exact, puis les photos. */
@IntegrationTest
class PhotoFlowTest {
    @Autowired TestApi api;
    @Autowired MockMvcTester mvc;
    @Autowired EventSheets events;
    String awa, event;

    @BeforeEach
    void anEvent() {
        awa = api.newCustomer();
        event = read(api.call(POST, EventFlowTest.EVENTS, awa, EventFlowTest.DETAILS), "$.id");
    }

    void paid() {
        events.markPaid(UUID.fromString(event), 15_000);
    }

    MvcTestResult send(String token, byte[] photo) {
        return send(token, "/photos", photo);
    }

    MvcTestResult send(String token, String path, byte[] photo) {
        return mvc.post().uri(EventFlowTest.EVENTS + "/" + event + path).multipart().file(new MockMultipartFile("photo", "photo.jpg", "image/jpeg", photo)).header("Authorization", "Bearer " + token).exchange();
    }

    static byte[] picture(int width, int height, String format) throws Exception {
        var out = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB), format, out);
        return out.toByteArray();
    }

    /** Une photo de téléphone porte l'endroit où elle a été prise, dans un bloc placé juste après son début. */
    static byte[] withHiddenPlace(byte[] jpeg) {
        byte[] secret = "Exif\0\0position secrete".getBytes(ISO_8859_1);
        var out = new ByteArrayOutputStream();
        out.write(jpeg, 0, 2);
        out.writeBytes(new byte[] {(byte) 0xFF, (byte) 0xE1, 0, (byte) (secret.length + 2)});
        out.writeBytes(secret);
        out.write(jpeg, 2, jpeg.length - 2);
        return out.toByteArray();
    }

    @Test
    void photosAreCleanedThenShownToTheGuests() throws Exception {
        assertThat(send(awa, picture(40, 30, "jpeg"))).as("d'abord le paiement").hasStatus(402);
        paid();
        var sent = send(awa, withHiddenPlace(picture(3000, 1500, "jpeg")));
        assertThat(sent).hasStatus(201);
        String first = read(sent, "$.photos[0]"), second = read(send(awa, picture(40, 30, "png")), "$.photos[1]");

        var served = api.call(GET, "/api/v1/public/photos/" + first, null, "");
        assertThat(served).hasStatusOk().hasContentType("image/jpeg");
        byte[] bytes = served.getResponse().getContentAsByteArray();
        assertThat(new String(bytes, ISO_8859_1)).doesNotContain("secrete");
        var image = ImageIO.read(new ByteArrayInputStream(bytes));
        assertThat(image.getWidth()).isEqualTo(2000);
        assertThat(image.getHeight()).isEqualTo(1000);

        var published = api.call(POST, EventFlowTest.EVENTS + "/" + event + "/publish", awa, "");
        assertThat(read(api.call(GET, "/api/v1/public/events/" + read(published, "$.slug"), null, ""), "$.photos")).isEqualTo("[\"%s\",\"%s\"]".formatted(first, second));

        assertThat(read(api.call(DELETE, EventFlowTest.EVENTS + "/" + event + "/photos/" + first, awa, ""), "$.photos")).isEqualTo("[\"" + second + "\"]");
        assertThat(api.call(GET, "/api/v1/public/photos/" + first, null, "")).hasStatus(404);
    }

    @Test
    void memoriesMakeAnAlbumApartFromTheInvitation() throws Exception {
        String album = EventFlowTest.EVENTS + "/" + event + "/memories";
        assertThat(send(awa, "/memories?moment=BEFORE", picture(40, 30, "jpeg"))).as("d'abord le paiement").hasStatus(402);
        paid();
        String cover = read(send(awa, picture(40, 30, "jpeg")), "$.photos[0]");
        String before = read(send(awa, "/memories?moment=BEFORE", picture(1600, 800, "jpeg")), "$.id");
        String after = read(send(awa, "/memories?moment=AFTER", picture(40, 30, "jpeg")), "$.id");
        assertThat(send(awa, "/memories?moment=SOMEDAY", picture(40, 30, "jpeg"))).hasStatus(400);

        assertThat(read(api.call(GET, album, awa, ""), "$[*].moment")).isEqualTo("[\"BEFORE\",\"AFTER\"]");
        assertThat(read(api.call(GET, EventFlowTest.EVENTS + "/" + event, awa, ""), "$.photos")).isEqualTo("[\"" + cover + "\"]");
        var small = ImageIO.read(new ByteArrayInputStream(api.call(GET, "/api/v1/public/photos/" + before + "?small=true", null, "").getResponse().getContentAsByteArray()));
        assertThat(small.getWidth()).isEqualTo(480);

        String page = "/api/v1/public/events/" + read(api.call(POST, EventFlowTest.EVENTS + "/" + event + "/publish", awa, ""), "$.slug");
        assertThat(read(api.call(GET, page, null, ""), "$.memories[*].id")).isEqualTo("[\"%s\",\"%s\"]".formatted(before, after));

        String moussa = api.newCustomer();
        assertThat(api.call(GET, album, moussa, "")).hasStatus(404);
        assertThat(send(moussa, "/memories?moment=AFTER", picture(40, 30, "jpeg"))).hasStatus(404);
        assertThat(api.call(DELETE, album + "/" + before, moussa, "")).hasStatus(404);
        assertThat(api.call(DELETE, album + "/" + cover, awa, "")).as("une photo de l'invitation ne s'enlève pas d'ici").hasStatus(204);
        assertThat(api.call(GET, "/api/v1/public/photos/" + cover, null, "")).hasStatusOk();
        assertThat(api.call(DELETE, album + "/" + before, awa, "")).hasStatus(204);
        assertThat(api.call(GET, "/api/v1/public/photos/" + before + "?small=true", null, "")).hasStatus(404);
        assertThat(read(api.call(GET, page, null, ""), "$.memories[*].id")).isEqualTo("[\"" + after + "\"]");
    }

    @Test
    void anErasedPartyTakesItsPhotosWithIt() throws Exception {
        paid();
        String cover = read(send(awa, picture(40, 30, "jpeg")), "$.photos[0]"), after = read(send(awa, "/memories?moment=AFTER", picture(40, 30, "jpeg")), "$.id");
        String slug = read(api.call(POST, EventFlowTest.EVENTS + "/" + event + "/publish", awa, ""), "$.slug");
        String party = EventFlowTest.EVENTS + "/" + event;
        assertThat(api.call(DELETE, party, api.newCustomer(), "")).as("la fête d'un autre").hasStatus(404);
        assertThat(Path.of("target/photos", cover + ".jpg")).exists();

        assertThat(api.call(DELETE, party, awa, "")).hasStatus(204);
        assertThat(api.call(GET, party, awa, "")).hasStatus(404);
        assertThat(api.call(GET, "/api/v1/public/events/" + slug, null, "")).hasStatus(404);
        for (String photo : List.of(cover, after)) {
            assertThat(api.call(GET, "/api/v1/public/photos/" + photo, null, "")).hasStatus(404);
            assertThat(Path.of("target/photos", photo + ".jpg")).doesNotExist();
            assertThat(Path.of("target/photos", photo + "-petite.jpg")).doesNotExist();
        }
    }

    @Test
    void memoriesNeedTheirFormula() throws Exception {
        event = read(api.call(POST, EventFlowTest.EVENTS, awa, EventFlowTest.DETAILS.replace("[\"BEFORE\"]", "[]")), "$.id");
        events.markPaid(UUID.fromString(event), 10_000);
        assertThat(send(awa, "/memories?moment=BEFORE", picture(40, 30, "jpeg"))).hasStatus(422);
    }

    @Test
    void onlyRealPicturesOfTheOwnerAreKept() throws Exception {
        paid();
        assertThat(send(awa, "<svg onload=alert(1)>".getBytes(ISO_8859_1))).hasStatus(422);
        assertThat(send(awa, new byte[0])).hasStatus(422);
        assertThat(send(awa, picture(10, 10, "gif"))).hasStatus(422);
        assertThat(send(awa, picture(8000, 8000, "png"))).as("petit fichier, image énorme").hasStatus(422);
        byte[] whole = picture(40, 30, "png");
        assertThat(send(awa, java.util.Arrays.copyOf(whole, whole.length / 2))).hasStatus(422);

        String moussa = api.newCustomer(), photo = read(send(awa, picture(40, 30, "jpeg")), "$.photos[0]");
        assertThat(send(moussa, picture(40, 30, "jpeg"))).hasStatus(404);
        assertThat(api.call(DELETE, EventFlowTest.EVENTS + "/" + event + "/photos/" + photo, moussa, "")).hasStatus(404);
        assertThat(api.call(GET, "/api/v1/public/photos/" + photo, null, "")).hasStatusOk();
    }

    @Test
    void theLocationFollowsThePlace() {
        String location = EventFlowTest.EVENTS + "/" + event + "/location";
        assertThat(read(api.call(PUT, location, awa, "{\"position\":{\"lat\":14.75,\"lon\":-17.47}}"), "$.details.location.lat")).isEqualTo("14.75");
        assertThat(read(api.call(PUT, location, awa, "{\"link\":\"https://maps.google.com/?q=14.6928,-17.4467\"}"), "$.details.location.lon")).isEqualTo("-17.4467");
        assertThat(api.call(PUT, location, awa, "{\"link\":\"près du marché\"}")).hasStatus(422);
        assertThat(api.call(PUT, location, awa, "{\"position\":{\"lat\":140,\"lon\":0}}")).hasStatus(400);
        assertThat(api.call(PUT, location, awa, "{}")).hasStatus(422);
        assertThat(api.call(PUT, location, api.newCustomer(), "{\"position\":{\"lat\":14.75,\"lon\":-17.47}}")).hasStatus(404);

        String here = EventFlowTest.DETAILS.replace("14.7215", "14.6928").replace("-17.4634", "-17.4467");
        assertThat(read(api.call(PUT, EventFlowTest.EVENTS + "/" + event, awa, here.replace("17:00", "18:00")), "$.details.location.lat")).isEqualTo("14.6928");
        assertThat(read(api.call(PUT, EventFlowTest.EVENTS + "/" + event, awa, here.replace("Sacré-Cœur", "Yoff")), "$.details.location")).as("l'ancien plan mènerait les invités au mauvais endroit").isEqualTo("null");
    }
}
