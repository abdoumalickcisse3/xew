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
        return new EventDetails(Type.WEDDING, Religion.MUSLIM, List.of("Khady Sarr", "Ibrahima Ba"), null, List.of(moments), deliverables, memories, null, null, null, null, null);
    }

    static Moment ceremony(LocalDate date, LocalTime time, String place) {
        return new Moment("Mariage", true, date, time, place, null);
    }

    @Test
    void pricesAreTheApprovedOnes() {
        assertThat(EventRules.priceXof(wedding(Set.of(POSTER), Set.of()))).isEqualTo(15_000);
        assertThat(EventRules.priceXof(wedding(Set.of(POSTER, VIDEO), Set.of()))).isEqualTo(25_000);
        assertThat(EventRules.priceXof(wedding(Set.of(POSTER, VIDEO, GUEST_PDF), Set.of()))).isEqualTo(35_000);
        assertThat(EventRules.priceXof(wedding(Set.of(SITE, POSTER), Set.of()))).isEqualTo(60_000);
        assertThat(EventRules.priceXof(wedding(Set.of(SITE), Set.of(Memory.BEFORE)))).isEqualTo(75_000);
    }

    @Test
    void aVideoAloneNeedsNoPlace() {
        var withoutPlace = ceremony(LocalDate.of(2027, 2, 20), null, null);
        assertThat(EventRules.missing(wedding(Set.of(VIDEO), Set.of(), withoutPlace))).isEmpty();
        assertThat(EventRules.missing(wedding(Set.of(GUEST_PDF), Set.of(), withoutPlace))).containsExactly("time", "place");
    }

    @Test
    void aWeddingNeedsTwoNamesAndAReligion() {
        var details = new EventDetails(Type.WEDDING, null, List.of("Khady"), null, null, null, null, null, null, null, null, null);
        assertThat(EventRules.missing(details)).containsExactly("names", "religion", "date", "deliverables");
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
