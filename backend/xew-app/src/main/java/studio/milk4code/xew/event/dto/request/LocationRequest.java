package studio.milk4code.xew.event.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import studio.milk4code.xew.event.api.EventDetails;

/** La position du téléphone, ou un lien Google Maps ou Yango partagé par la personne. */
public record LocationRequest(@Valid EventDetails.Location position, @Size(max = 2000) String link) {}
