package studio.milk4code.xew.assistant.service;

import static java.nio.charset.StandardCharsets.UTF_8;

import java.io.IOException;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.event.api.EventSheet;
import tools.jackson.databind.json.JsonMapper;

/** Le rôle de l'agent : ce qu'on lui dit avant qu'il parle, et les actions qu'il a le droit de demander. */
@Component
class Script {
    private final String instructions = read("consigne.md");
    private final String wolofRules = read("langue-wo.md").strip();
    private final String frenchRules = read("langue-fr.md").strip();
    private final List<?> tools;
    private final JsonMapper json;
    private final Clock clock;
    private final String model;

    Script(JsonMapper json, Clock clock, @Value("${xew.assistant.model}") String model) {
        this.json = json;
        this.clock = clock;
        this.model = model;
        this.tools = json.readValue(read("outils.json"), List.class);
    }

    String model() {
        return model;
    }

    /** Une reprise repart de la fiche : l'agent ne redemande rien, même après une coupure ou le lendemain. */
    Map<String, Object> setup(String displayName, boolean french, EventSheet known, Map<String, Object> knownForAgent) {
        String person = displayName.isBlank()
                ? "La personne s'est connectée, mais tu ne connais pas encore son prénom. Demande-le-lui une fois, juste après l'avoir saluée, puis envoie-le dans prenom avec remplir_fiche."
                : "La personne s'est connectée avec son compte. Elle s'appelle " + displayName + ". Salue-la par son prénom, simplement. Ne lui demande jamais son nom.";
        String start = known == null
                ? "C'est le début : invite-la à raconter sa fête."
                : "Vous avez déjà commencé. Voici ce que tu sais, ne le redemande pas et reprends là où ça s'est arrêté, sans tout répéter :\n" + json.writeValueAsString(knownForAgent);
        String text = instructions.replace("{aujourdhui}", FrenchDates.full(LocalDate.now(clock))).replace("{langue}", french ? frenchRules : wolofRules).replace("{debut}", start).replace("{personne}", person);
        return Map.of(
                "model", "models/" + model,
                "generationConfig", Map.of("responseModalities", List.of("AUDIO")),
                "systemInstruction", Map.of("parts", List.of(Map.of("text", text))),
                "tools", tools,
                "inputAudioTranscription", Map.of(),
                "outputAudioTranscription", Map.of());
    }

    private static String read(String name) {
        try {
            return new ClassPathResource("assistant/" + name).getContentAsString(UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }
}
