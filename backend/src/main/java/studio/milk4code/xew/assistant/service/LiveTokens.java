package studio.milk4code.xew.assistant.service;

import java.util.Map;

/** Fournit un jeton à usage unique vers l'IA vocale, avec sa consigne enfermée dedans. */
public interface LiveTokens {
    String create(Map<String, Object> setup);
}
