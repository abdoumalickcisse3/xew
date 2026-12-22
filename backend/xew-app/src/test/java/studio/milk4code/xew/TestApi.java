package studio.milk4code.xew;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.springframework.http.MediaType.APPLICATION_JSON;

import com.jayway.jsonpath.JsonPath;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.context.annotation.Fallback;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import studio.milk4code.xew.identity.domain.User;
import studio.milk4code.xew.identity.service.CodeSender;

/** Appelle l'API comme le ferait le site, et reçoit les codes à la place du téléphone. */
@Fallback
public class TestApi implements CodeSender {
    private final MockMvcTester mvc;
    private final Map<String, String> phones = new ConcurrentHashMap<>();

    TestApi(MockMvcTester mvc) {
        this.mvc = mvc;
    }

    @Override
    public void send(String phone, String code, User.Language language) {
        phones.put(phone, code);
    }

    public String codeReceivedBy(String phone) {
        return phones.get(phone);
    }

    public MvcTestResult call(HttpMethod method, String url, String token, String body) {
        var request = mvc.method(method).uri(url).contentType(APPLICATION_JSON).content(body);
        if (token != null) request.header("Authorization", "Bearer " + token);
        return request.exchange();
    }

    public static String randomPhone() {
        return "+22177%07d".formatted(ThreadLocalRandom.current().nextInt(1_000_000, 10_000_000));
    }

    public MvcTestResult askCode(String phone) {
        return call(HttpMethod.POST, "/api/v1/auth/codes", null, "{\"phone\":\"%s\",\"language\":\"WO\"}".formatted(phone));
    }

    public MvcTestResult login(String phone, String code) {
        return call(HttpMethod.POST, "/api/v1/auth/sessions", null, "{\"phone\":\"%s\",\"code\":\"%s\",\"language\":\"WO\"}".formatted(phone, code));
    }

    /** Un nouveau client, connecté. */
    public String newCustomer() {
        String phone = randomPhone();
        askCode(phone);
        return read(login(phone, codeReceivedBy(phone)), "$.token");
    }

    public static String read(MvcTestResult result, String path) {
        try {
            return String.valueOf(JsonPath.<Object>read(result.getResponse().getContentAsString(UTF_8), path));
        } catch (java.io.UnsupportedEncodingException e) {
            throw new IllegalStateException(e);
        }
    }
}
