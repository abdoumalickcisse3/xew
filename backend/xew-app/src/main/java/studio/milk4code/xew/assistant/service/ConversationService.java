package studio.milk4code.xew.assistant.service;

import jakarta.validation.Validator;
import java.time.Clock;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import studio.milk4code.xew.assistant.domain.Conversation;
import studio.milk4code.xew.assistant.dto.request.ToolRequest;
import studio.milk4code.xew.assistant.dto.response.ConnectionResponse;
import studio.milk4code.xew.assistant.dto.response.ConversationState;
import studio.milk4code.xew.assistant.dto.response.ToolResponse;
import studio.milk4code.xew.assistant.llm.LiveTokens;
import studio.milk4code.xew.assistant.repository.ConversationRepository;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.api.EventDetails.Deliverable;
import studio.milk4code.xew.event.api.EventSheet;
import studio.milk4code.xew.event.api.EventSheets;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.identity.api.Profiles;

/**
 * L'agent parle, le serveur décide. L'IA demande des actions, et chacune est contrôlée ici :
 * ce qui manque, les dates, le prix et l'accord du client ne dépendent jamais de ce qu'elle affirme.
 */
@Service
@Transactional
public class ConversationService {
    static final int MAX_PER_DAY = 15;
    static final int MAX_CONNECTIONS = 12;
    /** Seules ces informations peuvent attendre : sans le type ni la formule, il n'y a pas de prix. */
    private static final Set<String> CAN_WAIT = Set.of("noms", "religion", "date", "heure", "lieu");

    private final ConversationRepository conversations;
    private final EventSheets events;
    private final Profiles profiles;
    private final Script script;
    private final ObjectProvider<LiveTokens> tokens;
    private final Validator validator;
    private final Clock clock;

    ConversationService(ConversationRepository conversations, EventSheets events, Profiles profiles, Script script, ObjectProvider<LiveTokens> tokens,
            Validator validator, Clock clock) {
        this.conversations = conversations;
        this.events = events;
        this.profiles = profiles;
        this.script = script;
        this.tokens = tokens;
        this.validator = validator;
        this.clock = clock;
    }

    public ConnectionResponse start(CurrentUser user, UUID eventId) {
        if (user.isAdmin()) throw new BusinessException(HttpStatus.FORBIDDEN, "L'agent vocal parle avec les clients");
        if (conversations.countByOwnerIdAndCreatedAtAfter(user.id(), clock.instant().minus(Duration.ofDays(1))) >= MAX_PER_DAY) throw tooMany();
        var event = eventId == null ? null : events.get(user, eventId);
        return connect(user, conversations.save(new Conversation(user.id(), eventId, event != null && !event.details().memories().isEmpty())), event);
    }

    /** Après une coupure, ou quand Google ferme une connexion trop longue. */
    public ConnectionResponse reconnect(CurrentUser user, UUID id) {
        var conversation = find(user, id);
        if (conversation.getConnections() >= MAX_CONNECTIONS) throw tooMany();
        return connect(user, conversation, event(user, conversation));
    }

    private ConnectionResponse connect(CurrentUser user, Conversation conversation, EventSheet event) {
        var channel = tokens.getIfAvailable();
        if (channel == null) throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "L'agent vocal n'est pas encore ouvert");
        conversation.countConnection();
        var known = event == null ? Map.<String, Object>of() : situation(conversation, event);
        return new ConnectionResponse(channel.create(script.setup(profiles.displayName(user), profiles.choseFrench(user), event, known)), script.model(), ConversationState.from(conversation, event));
    }

    public ToolResponse execute(CurrentUser user, UUID id, ToolRequest request) {
        var conversation = find(user, id);
        Map<String, Object> args = request.args() == null ? Map.of() : request.args();
        var response = switch (request.name()) {
            case "remplir_fiche" -> fill(user, conversation, args);
            case "valider_fiche" -> quote(user, conversation, args);
            case "accepter_tarif" -> accept(user, conversation);
            case "terminer" -> end(conversation);
            default -> error("Action inconnue");
        };
        return new ToolResponse(response, ConversationState.from(conversation, event(user, conversation)));
    }

    private Map<String, Object> fill(CurrentUser user, Conversation conversation, Map<String, Object> args) {
        var errors = new ArrayList<String>();
        rename(user, args, errors);
        var before = event(user, conversation);
        var details = AgentSheet.merge(before == null ? AgentSheet.EMPTY : before.details(), args, errors);
        var event = save(user, conversation, before, details, errors);
        if (args.containsKey("a_preciser")) conversation.postpone(AgentSheet.texts(args.get("a_preciser")).stream().map(s -> s.toLowerCase(Locale.ROOT)).filter(CAN_WAIT::contains).toList());
        if (args.containsKey("souvenirs")) conversation.answerMemories();

        var response = event == null ? new LinkedHashMap<String, Object>() : situation(conversation, event);
        if (event != null && conversation.getQuotedPriceXof() != null && conversation.getQuotedPriceXof() != event.priceXof()) {
            conversation.cancelQuote();
            response.put("attention", "Le tarif a changé : appelle valider_fiche et annonce le nouveau prix.");
        }
        return finish(response, errors);
    }

    /** Le résumé est confirmé : c'est le seul endroit d'où l'agent peut tenir un prix. */
    private Map<String, Object> quote(CurrentUser user, Conversation conversation, Map<String, Object> args) {
        var response = fill(user, conversation, args.containsKey("moments") ? Map.of("moments", args.get("moments")) : Map.of());
        if (response.containsKey("erreur")) return response;
        var event = event(user, conversation);
        var missing = event == null ? List.of("type") : missing(conversation, event);
        if (!missing.isEmpty()) {
            return error("Il manque : " + String.join(", ", missing) + ". Si la personne l'a déjà dit, appelle remplir_fiche tout de suite, sans redemander. Sinon demande-le.");
        }
        if (isPaid(event)) {
            response.put("paiement", "Déjà payé : n'annonce aucun prix et suis a_demander. S'il est vide, remercie la personne et appelle terminer.");
            return response;
        }
        conversation.quote(event.priceXof());
        response.remove("attention");
        response.put("tarif_a_dire", "%,d FCFA".formatted(event.priceXof()).replaceAll("[^\\dA-Z]", " "));
        response.put("comprend", AgentSheet.included(event.details()));
        return response;
    }

    private Map<String, Object> accept(CurrentUser user, Conversation conversation) {
        if (isPaid(event(user, conversation))) return ok();
        if (conversation.getQuotedPriceXof() == null) return error("Appelle d'abord valider_fiche et annonce le tarif.");
        if (!conversation.isAccepted()) {
            events.acceptPrice(user, conversation.getEventId(), conversation.getQuotedPriceXof());
            conversation.accept(clock.instant());
        }
        return ok();
    }

    private Map<String, Object> end(Conversation conversation) {
        if (conversation.getEventId() == null) return error("La fête n'est pas encore connue.");
        conversation.end(clock.instant());
        return ok();
    }

    /** N'enregistre que si tout est juste : une erreur de l'IA ne casse jamais une fiche déjà bonne. */
    private EventSheet save(CurrentUser user, Conversation conversation, EventSheet before, EventDetails details, List<String> errors) {
        for (var v : validator.validate(details)) errors.add(v.getPropertyPath() + " : " + v.getMessage() + ".");
        if (!details.moments().isEmpty() && details.moments().stream().filter(EventDetails.Moment::main).count() != 1) errors.add("Il faut exactement un moment principal.");
        var today = java.time.LocalDate.now(clock);
        for (var m : details.moments()) if (m.date() != null && m.date().isBefore(today)) errors.add(m.name() + " : le " + m.date() + " est déjà passé, nous sommes le " + today + ".");
        if (isPaid(before) && !(details.deliverables().equals(before.details().deliverables()) && details.memories().equals(before.details().memories()))) {
            errors.add("La formule est déjà payée, elle ne change plus ici : l'équipe Xew peut aider.");
        }
        if (!errors.isEmpty() || details.equals(before == null ? AgentSheet.EMPTY : before.details())) return before;
        var saved = events.save(user, conversation.getEventId(), details);
        conversation.about(saved.id());
        return saved;
    }

    private void rename(CurrentUser user, Map<String, Object> args, List<String> errors) {
        String name = AgentSheet.text(args.get("prenom"));
        if (name == null) return;
        if (name.length() <= 60 && name.matches("[\\p{L}\\p{M}][\\p{L}\\p{M}' .-]*")) profiles.rename(user, name);
        else errors.add("Ce prénom n'est pas lisible, redemande-le.");
    }

    private Map<String, Object> situation(Conversation conversation, EventSheet event) {
        var d = event.details();
        var map = new LinkedHashMap<String, Object>();
        map.put("manque", missing(conversation, event));
        map.put("a_proposer", d.deliverables().contains(Deliverable.SITE) && !conversation.isMemoriesAnswered() ? List.of("souvenirs") : List.of());
        map.put("a_preciser", conversation.getPostponed());
        if (isPaid(event)) {
            map.put("paiement", "Déjà payé");
            map.put("a_demander", Stream.of(d.location() == null ? "position" : null, d.style() == null ? "style" : null, event.photos().isEmpty() ? "photos" : null).filter(Objects::nonNull).toList());
        }
        map.put("fiche", AgentSheet.describe(d));
        map.put("a_dire", AgentSheet.toSay(d));
        return map;
    }

    private static List<String> missing(Conversation conversation, EventSheet event) {
        return event.missing().stream().map(AgentSheet.FIELDS::get).filter(f -> !conversation.getPostponed().contains(f)).toList();
    }

    private static boolean isPaid(EventSheet event) {
        return event != null && event.paidXof() != null;
    }

    private EventSheet event(CurrentUser user, Conversation conversation) {
        return conversation.getEventId() == null ? null : events.get(user, conversation.getEventId());
    }

    private Conversation find(CurrentUser user, UUID id) {
        return conversations.findByIdAndOwnerId(id, user.id()).orElseThrow(() -> BusinessException.notFound("Conversation introuvable"));
    }

    private static Map<String, Object> finish(Map<String, Object> response, List<String> errors) {
        if (errors.isEmpty()) response.put("resultat", "ok");
        else response.put("erreur", String.join(" ", errors));
        return response;
    }

    private static Map<String, Object> ok() {
        return Map.of("resultat", "ok");
    }

    private static Map<String, Object> error(String message) {
        return Map.of("erreur", message);
    }

    private static BusinessException tooMany() {
        return new BusinessException(HttpStatus.TOO_MANY_REQUESTS, "Tu as beaucoup parlé avec Xew aujourd'hui. Reviens demain, ta fête est gardée.");
    }
}
