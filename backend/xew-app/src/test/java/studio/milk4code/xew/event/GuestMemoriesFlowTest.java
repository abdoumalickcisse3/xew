package studio.milk4code.xew.event;

import static java.nio.charset.StandardCharsets.ISO_8859_1;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static studio.milk4code.xew.TestApi.read;

import java.io.ByteArrayInputStream;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.UUID;
import java.util.zip.ZipInputStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;
import studio.milk4code.xew.event.api.EventSheets;

/** Avant, pendant, après : ce que les invités laissent, et ce que le client décide. */
@IntegrationTest
class GuestMemoriesFlowTest {
    private static final byte[] WEBM = "\u001A\u0045\u00DF\u00A3 un petit mot en wolof".getBytes(ISO_8859_1);
    @Autowired TestApi api;
    @Autowired MockMvcTester mvc;
    @Autowired EventSheets events;
    @Autowired JdbcTemplate sql;
    String awa, event, page;

    @BeforeEach
    void aPartyOnline() {
        awa = api.newCustomer();
        String id = read(api.call(POST, EventFlowTest.EVENTS, awa, EventFlowTest.DETAILS), "$.id");
        events.markPaid(UUID.fromString(id), 15_000);
        event = EventFlowTest.EVENTS + "/" + id;
        page = "/api/v1/public/events/" + read(api.call(POST, event + "/publish", awa, ""), "$.slug");
    }

    /** Une fiche refuse une date passée : l'essai la change dans la base, comme le temps le ferait. */
    void theDayWas(int daysAgo) {
        String day = LocalDateTime.now(ZoneOffset.UTC).minusHours(5).toLocalDate().minusDays(daysAgo).toString();
        sql.update("UPDATE events SET details = jsonb_set(details, '{moments}', (SELECT jsonb_agg(m || jsonb_build_object('date', ?::text)) FROM jsonb_array_elements(details->'moments') m)) WHERE id = ?::uuid",
                day, event.substring(event.lastIndexOf('/') + 1));
    }

    MvcTestResult photo(String name) throws Exception {
        return mvc.post().uri(page + "/memories").multipart().file(new MockMultipartFile("photo", "p.jpg", "image/jpeg", PhotoFlowTest.picture(40, 30, "jpeg"))).param("name", name).exchange();
    }

    MvcTestResult word(String name, String message, byte[] voice) {
        var request = mvc.post().uri(page + "/words").multipart();
        if (voice != null) request.file(new MockMultipartFile("voice", "voix", "text/html", voice));
        return request.param("name", name).param("message", message).exchange();
    }

    String phase() {
        var view = api.call(GET, page, null, "");
        return read(view, "$.phase") + " " + read(view, "$.openToGuests");
    }

    @Test
    void theInvitationFollowsTheParty() throws Exception {
        assertThat(phase()).isEqualTo("BEFORE false");
        assertThat(photo("Moussa")).as("rien avant la fête").hasStatus(422);
        assertThat(word("Moussa", "Bravo", null)).hasStatus(422);
        theDayWas(0);
        assertThat(phase()).isEqualTo("DURING true");
        theDayWas(7);
        assertThat(phase()).isEqualTo("AFTER true");
        theDayWas(8);
        assertThat(phase()).isEqualTo("AFTER false");
        assertThat(photo("Moussa")).hasStatus(422);
    }

    @Test
    void guestPhotosWaitForTheCustomer() throws Exception {
        assertThat(api.call(GET, page + "/album", null, "")).as("un album vide").hasStatus(404);
        theDayWas(0);
        assertThat(photo("  Moussa   Ndiaye ")).hasStatus(201);
        assertThat(read(api.call(GET, page, null, ""), "$.memories")).isEqualTo("[]");

        var waiting = api.call(GET, event + "/memories", awa, "");
        assertThat(read(waiting, "$[0].guestName")).isEqualTo("Moussa Ndiaye");
        assertThat(read(waiting, "$[0].approved")).isEqualTo("false");
        String approval = event + "/memories/" + read(waiting, "$[0].id") + "/approval";
        assertThat(api.call(PUT, approval, api.newCustomer(), "")).hasStatus(404);
        assertThat(api.call(PUT, approval, awa, "")).hasStatus(204);
        assertThat(read(api.call(GET, page, null, ""), "$.memories[0].moment")).isEqualTo("DURING");

        var album = api.call(GET, page + "/album", null, "");
        assertThat(album).hasStatusOk().hasContentType("application/zip");
        var names = new ArrayList<String>();
        try (var zip = new ZipInputStream(new ByteArrayInputStream(album.getResponse().getContentAsByteArray()))) {
            for (var e = zip.getNextEntry(); e != null; e = zip.getNextEntry()) names.add(e.getName());
        }
        assertThat(names).containsExactly("2-pendant-001.jpg");
    }

    @Test
    void wordsAreWrittenOrSpoken() throws Exception {
        theDayWas(0);
        assertThat(word("Tante Awa", "Que Dieu vous garde", WEBM)).hasStatus(201);
        assertThat(word("Moussa", " ", null)).as("ni mot ni voix").hasStatus(422);
        assertThat(word(" ", "Bravo", null)).hasStatus(422);
        assertThat(word("Robot", "", "<script>alert(1)</script>".getBytes(ISO_8859_1))).as("ce n'est pas un son").hasStatus(422);
        assertThat(read(api.call(GET, page, null, ""), "$.words")).isEqualTo("[]");

        String id = read(api.call(GET, event + "/words", awa, ""), "$[0].id");
        assertThat(api.call(PUT, event + "/words/" + id + "/approval", awa, "")).hasStatus(204);
        assertThat(read(api.call(GET, page, null, ""), "$.words[0].voice")).isEqualTo("true");
        var voice = api.call(GET, "/api/v1/public/words/" + id, null, "");
        assertThat(voice).hasStatusOk().hasContentType("audio/webm");
        assertThat(voice.getResponse().getContentAsByteArray()).isEqualTo(WEBM);

        assertThat(api.call(DELETE, event + "/words/" + id, api.newCustomer(), "")).hasStatus(404);
        assertThat(api.call(DELETE, event + "/words/" + id, awa, "")).hasStatus(204);
        assertThat(api.call(GET, "/api/v1/public/words/" + id, null, "")).hasStatus(404);
    }

    @Test
    void theStoryAndTheDressAreToldByTheCustomer() {
        String sections = """
                {"story":[{"when":"2023","title":"La rencontre","text":"Un thé chez des amis"}],"dress":[{"name":"Le soir","text":"Bordeaux et or","colors":["#74172c","#b5832f"]}]}""";
        theDayWas(1);
        assertThat(read(api.call(PUT, event + "/sections", awa, sections), "$.details.story[0].title")).isEqualTo("La rencontre");
        assertThat(read(api.call(GET, page, null, ""), "$.dress[0].colors[1]")).isEqualTo("#b5832f");
        assertThat(api.call(PUT, event + "/sections", awa, sections.replace("#74172c", "url(//x)"))).hasStatus(400);
        assertThat(api.call(PUT, event + "/sections", api.newCustomer(), sections)).hasStatus(404);
        assertThat(read(api.call(PUT, event + "/sections", awa, "{\"story\":[],\"dress\":[]}"), "$.details.story")).isEqualTo("[]");
    }
}
