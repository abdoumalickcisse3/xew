package studio.milk4code.xew.event;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

/** Une fête en préparation, vue par les autres domaines : la fiche, ce qui lui manque, son prix en FCFA, le prix accepté et ce qui est payé. */
public record EventSheet(@NotNull UUID id, @NotNull EventDetails details, @NotNull List<String> missing, @NotNull Integer priceXof, Integer acceptedXof, Integer paidXof) {}
