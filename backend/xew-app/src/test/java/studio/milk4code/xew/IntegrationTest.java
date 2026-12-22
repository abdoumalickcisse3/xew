package studio.milk4code.xew;

import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;

/** Toute l'application, sur une vraie base PostgreSQL. */
@Retention(RetentionPolicy.RUNTIME)
@SpringBootTest(properties = {
    "xew.admin-token=" + IntegrationTest.ADMIN_TOKEN,
    "xew.secret=secret-de-test-qui-ne-sert-nulle-part-ailleurs",
    "springdoc.api-docs.enabled=true",
    "xew.photos.folder=target/photos",
    "spring.datasource.url=${XEW_DB_URL_TEST:jdbc:postgresql://localhost:5432/xew_test}"
})
@AutoConfigureMockMvc
@Import(TestApi.class)
public @interface IntegrationTest {
    String ADMIN_TOKEN = "jeton-de-test-de-vingt-quatre-caracteres";
}
