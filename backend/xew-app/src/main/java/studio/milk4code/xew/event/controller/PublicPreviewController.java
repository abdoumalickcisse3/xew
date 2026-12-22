package studio.milk4code.xew.event.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.event.dto.response.PublicEventResponse;
import studio.milk4code.xew.event.service.PreviewService;

/** L'aperçu s'ouvre avec son lien, pour que le site puisse le dessiner sans connaître le compte du client. */
@RestController
class PublicPreviewController {
    private final PreviewService previews;

    PublicPreviewController(PreviewService previews) {
        this.previews = previews;
    }

    @GetMapping("/api/v1/public/previews/{token}")
    PublicEventResponse get(@PathVariable String token) {
        return previews.open(token);
    }
}
