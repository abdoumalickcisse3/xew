package studio.milk4code.xew;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class XewApplication {
    public static void main(String[] args) {
        SpringApplication.run(XewApplication.class, args);
    }

    /** Toutes les dates de Xew se lisent à l'heure de Dakar. */
    @Bean
    Clock clock() {
        return Clock.system(ZoneId.of("Africa/Dakar"));
    }
}
