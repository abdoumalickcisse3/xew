package studio.milk4code.xew.event.service;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import studio.milk4code.xew.audit.api.AuditLog;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.event.api.EventDetails.Location;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.api.OrderSheet;
import studio.milk4code.xew.event.domain.Event;
import studio.milk4code.xew.event.domain.EventPhoto;
import studio.milk4code.xew.event.dto.request.SectionsRequest;
import studio.milk4code.xew.event.dto.response.EventResponse;
import studio.milk4code.xew.event.dto.response.GuestWordResponse;
import studio.milk4code.xew.event.dto.response.MemoryPhotoResponse;
import studio.milk4code.xew.event.dto.response.PublicEventResponse;
import studio.milk4code.xew.event.repository.EventPhotoRepository;
import studio.milk4code.xew.event.repository.EventRepository;
import studio.milk4code.xew.event.repository.GuestReplyRepository;
import studio.milk4code.xew.event.repository.GuestWordRepository;
import studio.milk4code.xew.identity.api.CurrentUser;

@Service
@Transactional
public class EventService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
    private final EventRepository events;
    private final EventPhotoRepository photos;
    private final GuestWordRepository words;
    private final GuestReplyRepository replies;
    private final AuditLog audit;
    private final Clock clock;

    EventService(EventRepository events, EventPhotoRepository photos, GuestWordRepository words, GuestReplyRepository replies, AuditLog audit, Clock clock) {
        this.events = events;
        this.photos = photos;
        this.words = words;
        this.replies = replies;
        this.audit = audit;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<EventResponse> list(CurrentUser user) {
        var found = user.isAdmin() ? events.findTop200ByOrderByCreatedAtDesc() : events.findTop200ByOwnerIdOrderByCreatedAtDesc(user.id());
        return withPhotos(found);
    }

    @Transactional(readOnly = true)
    public EventResponse get(CurrentUser user, UUID id) {
        return response(find(user, id));
    }

    public EventResponse create(CurrentUser user, EventDetails details) {
        checkDetails(details);
        return response(events.saveAndFlush(new Event(user.id(), slug(details), details)));
    }

    /** Une fiche remplie par l'équipe Xew au nom d'un client. */
    UUID createFor(UUID ownerId, EventDetails details) {
        checkDetails(details);
        var event = events.saveAndFlush(new Event(ownerId, slug(details), details));
        audit.record("xew", "EVENT_CREATED_FOR_CUSTOMER", event.getId());
        return event.getId();
    }

    public EventResponse update(CurrentUser user, UUID id, EventDetails details) {
        var event = find(user, id);
        checkDetails(details);
        // Un site en ligne ne doit jamais devenir incomplet.
        if (event.isPublished()) checkPublishable(details);
        int price = EventRules.priceXof(details);
        if (event.getPaidXof() != null && price > event.getPaidXof() && !EventRules.sameFormula(details, event.getDetails())) {
            throw BusinessException.invalid("La formule est déjà payée. Pour ajouter quelque chose, écris à l'équipe Xew");
        }
        // L'adresse d'un brouillon contient les prénoms : elle ne doit pas trahir celui que la famille cache.
        if (details.hidesName() && !event.getDetails().hidesName() && !event.isPublished()) event.moveTo(slug(details));
        event.update(EventRules.forgetOldLocation(event.getDetails(), details), price);
        return response(event);
    }

    public EventResponse publish(CurrentUser user, UUID id) {
        var event = find(user, id);
        checkDetails(event.getDetails());
        checkPublishable(event.getDetails());
        // L'équipe Xew peut offrir une fête, un client ne publie que ce qu'il a payé.
        if (!user.isAdmin() && (event.getPaidXof() == null || event.getPaidXof() < EventRules.priceXof(event.getDetails()))) {
            throw new BusinessException(HttpStatus.PAYMENT_REQUIRED, "Il faut d'abord payer la formule");
        }
        event.publish();
        audit.record(user.auditName(), "EVENT_PUBLISHED", id);
        return response(event);
    }

    /** Le lieu exact, pour la carte et les boutons Google Maps et Yango de l'invitation. */
    public EventResponse locate(CurrentUser user, UUID id, Location location) {
        var event = find(user, id);
        event.update(event.getDetails().at(location), EventRules.priceXof(event.getDetails()));
        return response(event);
    }

    public EventResponse dress(CurrentUser user, UUID id, EventDetails.Style style) {
        var event = find(user, id);
        event.update(event.getDetails().in(style), EventRules.priceXof(event.getDetails()));
        return response(event);
    }

    /** « Notre histoire » et « Tenue conseillée » se changent même après la fête : rien d'autre n'est vérifié. */
    public EventResponse tell(CurrentUser user, UUID id, SectionsRequest sections) {
        var event = find(user, id);
        event.update(event.getDetails().telling(sections.story(), sections.dress()), EventRules.priceXof(event.getDetails()));
        return response(event);
    }

    /** Le prénom est donné : l'invitation, l'affiche et la vidéo le montrent aussitôt. Permis même après la fête. */
    public EventResponse reveal(CurrentUser user, UUID id, List<String> names) {
        var event = find(user, id);
        if (!event.getDetails().hidesName()) throw BusinessException.invalid("Le prénom est déjà sur l'invitation");
        event.update(event.getDetails().naming(names), EventRules.priceXof(event.getDetails()));
        audit.record(user.auditName(), "NAME_REVEALED", id);
        return response(event);
    }

    /** Le client dit oui sur le site. La fiche doit être complète : c'est elle qu'il vient de relire. */
    public EventResponse agree(CurrentUser user, UUID id, int priceXof) {
        var details = find(user, id).getDetails();
        checkComplete(details);
        if (details.lacksReligionConsent()) throw BusinessException.invalid("Il manque ton accord pour garder la religion de la cérémonie");
        return acceptPrice(user, id, priceXof);
    }

    public EventResponse acceptPrice(CurrentUser user, UUID id, int priceXof) {
        var event = find(user, id);
        if (priceXof <= 0 || EventRules.priceXof(event.getDetails()) != priceXof) throw new BusinessException(HttpStatus.CONFLICT, "Le tarif a changé");
        event.acceptPrice(priceXof);
        audit.record(user.auditName(), "PRICE_ACCEPTED", id);
        return response(event);
    }

    @Transactional(readOnly = true)
    public OrderSheet order(UUID id) {
        var e = find(CurrentUser.XEW_TEAM, id);
        return new OrderSheet(e.getOwnerId(), e.getSlug(), e.isPublished(), e.getDetails(), e.getAcceptedXof(), e.getPaidXof(), replies.countByEventId(id));
    }

    public void markPaid(UUID id, int amountXof) {
        find(CurrentUser.XEW_TEAM, id).markPaid(amountXof);
    }

    @Transactional(readOnly = true)
    public Event findPublished(String slug) {
        return events.findBySlugAndStatus(slug, Event.Status.PUBLISHED).orElseThrow(() -> BusinessException.notFound("Fête introuvable"));
    }

    /** La fête, si ses invités peuvent y laisser une photo ou un mot aujourd'hui. */
    @Transactional(readOnly = true)
    public Event openToGuests(String slug) {
        var event = findPublished(slug);
        if (!EventRules.openToGuests(event.getDetails(), partyDay())) throw BusinessException.invalid("Les photos et les mots ne sont pas ouverts en ce moment.");
        return event;
    }

    /** À 3 heures du matin, la fête de la veille n'est pas finie. */
    private LocalDate partyDay() {
        return LocalDateTime.now(clock).minusHours(5).toLocalDate();
    }

    @Transactional(readOnly = true)
    public PublicEventResponse publicView(String slug) {
        return guestView(findPublished(slug));
    }

    /** Ce que verront les invités, même avant la mise en ligne. */
    @Transactional(readOnly = true)
    PublicEventResponse guestView(UUID id) {
        return guestView(find(CurrentUser.XEW_TEAM, id));
    }

    private PublicEventResponse guestView(Event event) {
        var today = partyDay();
        var memories = photos.findByEventIdAndMomentIsNotNullAndApprovedTrueOrderByCreatedAtAscIdAsc(event.getId()).stream().map(MemoryPhotoResponse::from).toList();
        return PublicEventResponse.from(event, photosOf(List.of(event)).getOrDefault(event.getId(), List.of()), memories,
                words.findByEventIdAndApprovedTrueOrderByCreatedAtAscIdAsc(event.getId()).stream().map(GuestWordResponse::from).toList(),
                EventRules.phase(event.getDetails(), today), EventRules.openToGuests(event.getDetails(), today));
    }

    /** La fête d'une autre personne n'existe pas pour ce client : même réponse que pour une adresse inconnue. */
    private Event find(CurrentUser user, UUID id) {
        var event = user.isAdmin() ? events.findById(id) : events.findByIdAndOwnerId(id, user.id());
        return event.orElseThrow(() -> BusinessException.notFound("Fête introuvable"));
    }

    private void checkDetails(EventDetails details) {
        rejectIfAny(EventRules.errors(details, LocalDate.now(clock)));
    }

    private static void checkComplete(EventDetails details) {
        var missing = EventRules.missing(details);
        if (!missing.isEmpty()) throw BusinessException.invalid("Il manque : " + String.join(", ", missing));
    }

    private static void checkPublishable(EventDetails details) {
        var errors = new ArrayList<String>();
        var missing = EventRules.missing(details);
        if (!missing.isEmpty()) errors.add("Il manque : " + String.join(", ", missing));
        if (!details.deliverables().contains(EventDetails.Deliverable.SITE)) errors.add("Le client n'a pas pris le site");
        if (!EventRules.hasModels(details.type())) errors.add("Il n'y a pas encore de modèle pour ce type de fête");
        rejectIfAny(errors);
    }

    private static void rejectIfAny(List<String> errors) {
        if (!errors.isEmpty()) throw BusinessException.invalid(String.join(". ", errors));
    }

    private EventResponse response(Event e) {
        return withPhotos(List.of(e)).getFirst();
    }

    /** Une seule lecture des photos, même pour une longue liste de fêtes. */
    private List<EventResponse> withPhotos(List<Event> found) {
        var photos = photosOf(found);
        return found.stream().map(e -> response(e, photos.getOrDefault(e.getId(), List.of()))).toList();
    }

    private Map<UUID, List<UUID>> photosOf(List<Event> found) {
        return photos.findByEventIdInAndMomentIsNullOrderByCreatedAtAscIdAsc(found.stream().map(Event::getId).toList()).stream()
                .collect(Collectors.groupingBy(EventPhoto::getEventId, Collectors.mapping(EventPhoto::getId, Collectors.toList())));
    }

    private static EventResponse response(Event e, List<UUID> photos) {
        return new EventResponse(e.getId(), e.getSlug(), e.getStatus(), e.getDetails(), EventRules.missing(e.getDetails()), EventRules.priceXof(e.getDetails()), e.getAcceptedXof(), e.getPaidXof(), photos, e.getCreatedAt());
    }

    /** Adresse lisible, avec une fin au hasard pour qu'on ne devine pas celle des autres fêtes. */
    private static String slug(EventDetails details) {
        String names = (details.hidesName() ? details.baby().parents() : details.names()).stream().map(n -> n.strip().split("\\s+")[0]).collect(Collectors.joining("-"));
        String clean = Normalizer.normalize(names, Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        String end = RANDOM.ints(8, 0, ALPHABET.length()).mapToObj(i -> ALPHABET.substring(i, i + 1)).collect(Collectors.joining());
        return (clean.isEmpty() ? "fete" : clean) + "-" + end;
    }
}
