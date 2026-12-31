package studio.milk4code.xew.event.service;

import static org.assertj.core.api.Assertions.assertThat;
import static studio.milk4code.xew.event.api.EventDetails.Deliverable.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.api.EventDetails.*;

class EventRulesTest {
    static final LocalDate TODAY = LocalDate.of(2026, 12, 21);

    static EventDetails wedding(Set<Deliverable> deliverables, Set<Memory> memories, Moment... moments) {
        return new EventDetails(Type.WEDDING, Religion.MUSLIM, List.of("Khady Sarr", "Ibrahima Ba"), null, List.of(moments), deliverables, memories, null, null, null, null, null, null, null, null);
    }

    static Moment ceremony(LocalDate date, LocalTime time, String place) {
        return new Moment("Mariage", true, date, time, place, null);
    }

    @Test
    void pricesAreTheApprovedOnes() {
        assertThat(EventRules.priceXof(wedding(Set.of(POSTER), Set.of()))).isEqualTo(5_000);
        assertThat(EventRules.priceXof(wedding(Set.of(POSTER, VIDEO, GUEST_PDF), Set.of()))).isEqualTo(5_000);
        assertThat(EventRules.priceXof(wedding(Set.of(SITE, POSTER), Set.of()))).isEqualTo(10_000);
        assertThat(EventRules.priceXof(wedding(Set.of(SITE), Set.of(Memory.BEFORE)))).isEqualTo(15_000);
    }

    @Test
    void aVideoAloneNeedsNoPlace() {
        var withoutPlace = ceremony(LocalDate.of(2027, 2, 20), null, null);
        assertThat(EventRules.missing(wedding(Set.of(VIDEO), Set.of(), withoutPlace))).isEmpty();
        assertThat(EventRules.missing(wedding(Set.of(GUEST_PDF), Set.of(), withoutPlace))).containsExactly("time", "place");
    }

    @Test
    void aWeddingNeedsTwoNamesAndAReligion() {
        var details = new EventDetails(Type.WEDDING, null, List.of("Khady"), null, null, null, null, null, null, null, null, null, null, null, null);
        assertThat(EventRules.missing(details)).containsExactly("names", "religion", "date", "deliverables");
    }

    @Test
    void aSecretNameLetsTheParentsInvite() {
        assertThat(EventRules.missing(baptism(List.of(), new Baby(Gender.GIRL, List.of("Awa Diop"), null, true)))).isEmpty();
        assertThat(EventRules.missing(baptism(List.of(), new Baby(Gender.GIRL, null, null, true)))).containsExactly("parents");
        assertThat(EventRules.missing(baptism(List.of(), new Baby(Gender.GIRL, List.of("Awa Diop"), null, false)))).containsExactly("names");
        assertThat(EventRules.missing(baptism(List.of("Mariama"), null))).isEmpty();
    }

    private static EventDetails baptism(List<String> names, Baby baby) {
        return new EventDetails(Type.BAPTISM, Religion.MUSLIM, names, null, List.of(ceremony(LocalDate.of(2027, 2, 20), LocalTime.of(10, 0), "Yoff")), Set.of(SITE), null, null, null, null, null, null, baby, null, null);
    }

    @Test
    void aBirthdayNeedsNoReligionButASurpriseNeedsItsHosts() {
        assertThat(EventRules.missing(birthday(null))).isEmpty();
        assertThat(EventRules.missing(birthday(new Birthday(40, false, false, Host.SELF, null, null, null, false, false, null)))).isEmpty();
        assertThat(EventRules.missing(birthday(new Birthday(40, false, false, Host.SURPRISE, null, null, null, false, false, null)))).containsExactly("hosts");
        assertThat(EventRules.errors(birthday(null), TODAY)).isEmpty();
    }

    private static EventDetails birthday(Birthday birthday) {
        return new EventDetails(Type.BIRTHDAY, null, List.of("Awa"), null, List.of(ceremony(LocalDate.of(2027, 2, 20), LocalTime.of(20, 0), "Ngor")), Set.of(SITE), null, null, null, null, null, null, null, birthday, null);
    }

    @Test
    void pastDatesAndTwoMainMomentsAreRejected() {
        var yesterday = ceremony(TODAY.minusDays(1), null, null);
        var tomorrow = ceremony(TODAY.plusDays(1), null, null);
        assertThat(EventRules.errors(wedding(Set.of(SITE), Set.of(), yesterday), TODAY)).hasSize(1);
        assertThat(EventRules.errors(wedding(Set.of(SITE), Set.of(), tomorrow, tomorrow), TODAY)).hasSize(1);
        assertThat(EventRules.errors(wedding(Set.of(SITE), Set.of(), tomorrow), TODAY)).isEmpty();
    }

    @Test
    void memoriesNeedTheSite() {
        assertThat(EventRules.errors(wedding(Set.of(POSTER), Set.of(Memory.AFTER)), TODAY)).hasSize(1);
    }
}
