package studio.milk4code.xew.payment.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.payment.dto.request.AttemptRequest;
import studio.milk4code.xew.payment.dto.response.PaymentPageResponse;
import studio.milk4code.xew.payment.service.PaymentService;

/** La page de paiement du site. Avoir le lien suffit : la personne n'est pas connectée dans son navigateur. */
@RestController
@RequestMapping("/api/v1/public/payments/{token}")
class PublicPaymentController {
    private final PaymentService payments;

    PublicPaymentController(PaymentService payments) {
        this.payments = payments;
    }

    @GetMapping
    PaymentPageResponse get(@PathVariable String token) {
        return payments.page(token);
    }

    @PostMapping("/attempts")
    PaymentPageResponse start(@PathVariable String token, @Valid @RequestBody AttemptRequest request) {
        return payments.start(token, request.method());
    }

    @PostMapping("/check")
    PaymentPageResponse check(@PathVariable String token) {
        return payments.check(token);
    }
}
