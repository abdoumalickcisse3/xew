package studio.milk4code.xew.event;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static studio.milk4code.xew.TestApi.read;

import java.io.IOException;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.FakeKonekt;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;

/** Un client raconte sa fête à la voix, l'équipe Xew remplit la fiche. */
@IntegrationTest
class VoiceNoteFlowTest {
    private static final byte[] WEBM = {0x1A, 0x45, (byte) 0xDF, (byte) 0xA3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
    static FakeKonekt whatsApp;
    @Autowired TestApi api;
    @Autowired MockMvcTester mvc;

    @DynamicPropertySource
    static void konekt(DynamicPropertyRegistry properties) throws IOException {
        whatsApp = new FakeKonekt(properties);
    }

    private MvcTestResult leave(String phone, byte[] sound) {
        return mvc.post().uri("/api/v1/public/voice-notes").multipart().file(new MockMultipartFile("voice", sound)).param("phone", phone).exchange();
    }

    private MvcTestResult team(HttpMethod method, String path, String body) {
        return api.call(method, "/api/v1/admin/voice-notes" + path, IntegrationTest.ADMIN_TOKEN, body);
    }

    private String idFor(String phone) {
        return read(team(GET, "", ""), "$[?(@.phone=='" + phone + "')].id").replaceAll("[\\[\\]\"]", "");
    }

    private static String wedding() {
        return "{\"type\":\"WEDDING\",\"religion\":\"CHRISTIAN\",\"names\":[\"Marie\",\"Jean\"],\"moments\":[{\"name\":\"Messe\",\"main\":true,\"date\":\"%s\",\"time\":\"10:00\",\"place\":\"Dakar\"}],\"deliverables\":[\"SITE\"]}".formatted(LocalDate.now().plusMonths(2));
    }

    @Test
    void theTeamListensThenFillsTheSheetForTheCustomer() {
        String phone = TestApi.randomPhone();
        assertThat(leave(phone.substring(4), WEBM)).hasStatus(201);
        assertThat(whatsApp.sentTo(FakeKonekt.TEAM)).anyMatch(m -> m.contains(phone) && m.contains("/commandes"));
        String id = idFor(phone);
        assertThat(team(GET, "/" + id + "/sound", "")).hasStatusOk().hasContentType("audio/webm");

        var sent = team(POST, "/" + id + "/event", wedding());
        assertThat(sent).hasStatus(201);
        assertThat(read(sent, "$.told")).isEqualTo("true");
        String event = read(sent, "$.eventId");
        assertThat(whatsApp.sentTo(phone)).last().asString().contains("/creer?fete=" + event);
        assertThat(idFor(phone)).as("le message est traité").isEmpty();
        assertThat(team(POST, "/" + id + "/event", wedding())).as("une seule fiche par message").hasStatus(409);

        // Le client retrouve sa fiche avec son numéro.
        api.askCode(phone);
        String token = read(api.login(phone, api.codeReceivedBy(phone)), "$.token");
        assertThat(read(api.call(GET, "/api/v1/events/" + event, token, ""), "$.details.names[0]")).isEqualTo("Marie");
        assertThat(api.call(GET, "/api/v1/events/" + event, api.newCustomer(), "")).hasStatus(404);
    }

    @Test
    void onlyRealVoicesAreKept() {
        String phone = TestApi.randomPhone();
        assertThat(leave(phone, "ceci n'est pas un son".getBytes())).hasStatus(422);
        assertThat(leave("12", WEBM)).hasStatus(422);
        for (int i = 0; i < 5; i++) assertThat(leave(phone, WEBM)).hasStatus(201);
        assertThat(leave(phone, WEBM)).hasStatus(429);
    }

    @Test
    void voicesAreForTheTeam() {
        String phone = TestApi.randomPhone();
        leave(phone, WEBM);
        String id = idFor(phone);
        assertThat(api.call(GET, "/api/v1/admin/voice-notes", null, "")).hasStatus(401);
        assertThat(api.call(GET, "/api/v1/admin/voice-notes/" + id + "/sound", api.newCustomer(), "")).hasStatus(403);
        assertThat(team(DELETE, "/" + id, "")).hasStatus(204);
        assertThat(team(GET, "/" + id, "")).hasStatus(404);
    }
}
