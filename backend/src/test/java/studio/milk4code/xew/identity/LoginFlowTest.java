package studio.milk4code.xew.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PATCH;
import static studio.milk4code.xew.TestApi.randomPhone;
import static studio.milk4code.xew.TestApi.read;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import studio.milk4code.xew.IntegrationTest;
import studio.milk4code.xew.TestApi;

@IntegrationTest
class LoginFlowTest {
    static final String ME = "/api/v1/me";

    @Autowired TestApi api;
    @Autowired JdbcClient db;

    /** Vieillit les codes d'un numéro, pour ne pas attendre pendant le test. */
    void timePasses(String phone, String interval) {
        db.sql("UPDATE login_codes SET created_at = created_at - CAST(? AS interval), expires_at = expires_at - CAST(? AS interval) WHERE phone = ?").params(interval, interval, phone).update();
    }

    static String wrong(String code) {
        return code.equals("0000") ? "0001" : "0000";
    }

    @Test
    void signInUpdateProfileAndSignOut() {
        String phone = randomPhone(), local = phone.substring(4);
        assertThat(read(api.askCode(local), "$.phone")).as("le numéro local est complété").isEqualTo(phone);
        var login = api.login(phone, api.codeReceivedBy(phone));
        assertThat(login).hasStatus(201);
        String token = read(login, "$.token");
        assertThat(token).hasSize(43);

        assertThat(read(api.call(GET, ME, token, ""), "$.phone")).isEqualTo(phone);
        assertThat(read(api.call(PATCH, ME, token, "{\"displayName\":\"Awa Ndiaye\"}"), "$.displayName")).isEqualTo("Awa Ndiaye");
        assertThat(read(api.call(PATCH, ME, token, "{\"language\":\"FR\"}"), "$.displayName")).as("le nom reste").isEqualTo("Awa Ndiaye");
        assertThat(api.call(PATCH, ME, token, "{\"displayName\":\"<script>\"}")).hasStatus(400);

        assertThat(api.call(DELETE, "/api/v1/auth/sessions/current", token, "")).hasStatus(204);
        assertThat(api.call(GET, ME, token, "")).as("la session est bien finie").hasStatus(401);
        assertThat(api.call(GET, ME, null, "")).hasStatus(401);
    }

    @Test
    void theSamePhoneKeepsTheSameAccount() {
        String phone = randomPhone();
        api.askCode(phone);
        String first = read(api.login(phone, api.codeReceivedBy(phone)), "$.user.id");
        timePasses(phone, "2 minutes");
        api.askCode(phone);
        assertThat(read(api.login(phone, api.codeReceivedBy(phone)), "$.user.id")).isEqualTo(first);
    }

    @Test
    void aCodeWorksOnceAndNotForever() {
        String phone = randomPhone();
        api.askCode(phone);
        String code = api.codeReceivedBy(phone);
        assertThat(api.login(phone, code)).hasStatus(201);
        assertThat(api.login(phone, code)).as("déjà utilisé").hasStatus(401);

        timePasses(phone, "2 minutes");
        api.askCode(phone);
        String second = api.codeReceivedBy(phone);
        timePasses(phone, "11 minutes");
        assertThat(api.login(phone, second)).as("trop vieux").hasStatus(401);
    }

    @Test
    void guessingIsStopped() {
        String phone = randomPhone();
        api.askCode(phone);
        String code = api.codeReceivedBy(phone);
        for (int i = 0; i < 5; i++) assertThat(api.login(phone, wrong(code))).hasStatus(401);
        assertThat(api.login(phone, code)).as("même le bon code ne passe plus").hasStatus(401);
    }

    @Test
    void sendingIsLimited() {
        String phone = randomPhone();
        assertThat(api.askCode(phone)).hasStatus(202);
        assertThat(api.askCode(phone)).as("une minute d'attente").hasStatus(429);
        for (int i = 0; i < 4; i++) {
            timePasses(phone, "2 minutes");
            assertThat(api.askCode(phone)).hasStatus(202);
        }
        timePasses(phone, "2 minutes");
        assertThat(api.askCode(phone)).as("cinq codes par jour").hasStatus(429);
        assertThat(api.askCode("123")).hasStatus(422);
        assertThat(api.askCode("33 821 00 00")).as("un fixe ne reçoit pas de message").hasStatus(422);
    }

    @Test
    void theDatabaseNeverHoldsACodeOrAToken() {
        String phone = randomPhone();
        api.askCode(phone);
        String code = api.codeReceivedBy(phone), token = read(api.login(phone, code), "$.token");
        assertThat(db.sql("SELECT code_hash FROM login_codes WHERE phone = ?").param(phone).query(String.class).single()).hasSize(64).isNotEqualTo(code);
        assertThat(db.sql("SELECT count(*) FROM sessions WHERE token_hash = ?").param(token).query(Long.class).single()).isZero();
    }
}
