package studio.milk4code.xew.payment.controller;

import io.swagger.v3.oas.annotations.Parameter;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.payment.dto.response.PaymentLinkResponse;
import studio.milk4code.xew.payment.service.PaymentService;

@RestController
class PaymentController {
    private final PaymentService payments;

    PaymentController(PaymentService payments) {
        this.payments = payments;
    }

    /** Toujours le même lien pour une même fête. */
    @PostMapping("/api/v1/events/{id}/payment")
    PaymentLinkResponse link(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        return payments.link(user, id);
    }
}
