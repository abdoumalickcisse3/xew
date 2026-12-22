package studio.milk4code.xew.event;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static studio.milk4code.xew.TestApi.read;

import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;
import studio.milk4code.xew.event.api.EventSheets;

/** Le style choisi, puis l'invitation vue avant sa mise en ligne. */
@IntegrationTest
class PreviewFlowTest {
    @Autowired TestApi api;
    @Autowired EventSheets events;
    String awa, event;

    @BeforeEach
    void anEvent() {
        awa = api.newCustomer();
        event = EventFlowTest.EVENTS + "/" + read(api.call(POST, EventFlowTest.EVENTS, awa, EventFlowTest.DETAILS), "$.id");
    }

    String paidPreview() {
        events.markPaid(UUID.fromString(event.substring(event.lastIndexOf('/') + 1)), 75_000);
        return read(api.call(GET, event + "/preview", awa, ""), "$.token");
    }

    @Test
    void theChosenStyleReachesTheInvitation() {
        assertThat(read(api.call(PUT, event + "/style", awa, "{\"style\":\"NUIT_DOREE\"}"), "$.details.style")).isEqualTo("NUIT_DOREE");
        assertThat(api.call(PUT, event + "/style", awa, "{\"style\":\"FLUO\"}")).hasStatus(400);
        assertThat(api.call(PUT, event + "/style", awa, "{}")).hasStatus(400);
        assertThat(api.call(PUT, event + "/style", api.newCustomer(), "{\"style\":\"NUIT_DOREE\"}")).hasStatus(404);
        assertThat(read(api.call(GET, "/api/v1/public/previews/" + paidPreview(), null, ""), "$.style")).isEqualTo("NUIT_DOREE");
    }

    @Test
    void onlyTheOwnerGetsTheLinkAndOnlyOncePaid() {
        assertThat(api.call(GET, event + "/preview", awa, "")).hasStatus(402);
        String token = paidPreview();
        assertThat(api.call(GET, event + "/preview", api.newCustomer(), "")).hasStatus(404);
        assertThat(read(api.call(GET, event + "/preview", awa, ""), "$.ready")).isEqualTo("[\"SITE\",\"STORY\",\"PRINT\",\"VIDEO\",\"GUEST_PDF\"]");
        for (String forged : new String[] {token.substring(0, 36), token.substring(0, 37) + "0".repeat(32), "x." + token.substring(37), UUID.randomUUID() + token.substring(36)}) {
            assertThat(api.call(GET, "/api/v1/public/previews/" + forged, null, "")).as(forged).hasStatus(404);
        }
    }
}
