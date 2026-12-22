package studio.milk4code.xew;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.HttpMethod.GET;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.json.JsonMapper;

@IntegrationTest
class ApiContractTest {
    static final Path CONTRACT = Path.of("../../shared/openapi.json");

    @Autowired TestApi api;

    /** Le site génère ses types depuis ce fichier. Pour l'actualiser : mvn test -Dtest=ApiContractTest -Dxew.contract.write=true */
    @Test
    void theContractIsUpToDate() throws Exception {
        var mapper = JsonMapper.builder().enable(SerializationFeature.INDENT_OUTPUT).enable(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS).build();
        var body = api.call(GET, "/v3/api-docs", null, "").getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        String current = mapper.writeValueAsString(mapper.readValue(body, java.util.TreeMap.class)) + "\n";
        if (Boolean.getBoolean("xew.contract.write")) Files.writeString(CONTRACT, current);
        assertThat(current).as("L'API a changé : actualise shared/openapi.json").isEqualTo(Files.readString(CONTRACT));
    }
}
