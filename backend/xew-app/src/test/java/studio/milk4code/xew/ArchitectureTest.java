package studio.milk4code.xew;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ArchitectureTest {
    /** Un domaine n'utilise d'un autre que son paquet `api`, et jamais en boucle. */
    @Test
    void domainsStaySeparate() {
        ApplicationModules.of(XewApplication.class).verify();
    }
}
