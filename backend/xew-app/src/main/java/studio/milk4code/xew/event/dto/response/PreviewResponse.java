package studio.milk4code.xew.event.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * Ce que le client peut voir avant de publier, à l'adresse /apercu/{token} du site.
 * `ready` est ce que Xew sait fabriquer, `later` ce qui est payé mais que Xew ne fabrique pas encore.
 */
public record PreviewResponse(@NotNull String token, @NotNull List<Piece> ready, @NotNull List<Piece> later) {

    public enum Piece { SITE, STORY, PRINT, VIDEO, GUEST_PDF }
}
