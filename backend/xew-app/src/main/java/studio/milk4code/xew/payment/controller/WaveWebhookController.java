package studio.milk4code.xew.payment.controller;

import static java.nio.charset.StandardCharsets.UTF_8;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.payment.provider.WaveSignature;
import studio.milk4code.xew.payment.service.PaymentService;
import tools.jackson.databind.json.JsonMapper;

/** Wave prévient ici qu'un paiement a changé. Le même message peut arriver plusieurs fois. */
@Hidden
@RestController
class WaveWebhookController {
    private final PaymentService payments;
    private final WaveSignature signature;
    private final JsonMapper json;

    WaveWebhookController(PaymentService payments, WaveSignature signature, JsonMapper json) {
        this.payments = payments;
        this.signature = signature;
        this.json = json;
    }

    /** Le corps est lu tel quel : la signature porte sur chaque octet. */
    @PostMapping("/api/v1/webhooks/wave")
    void receive(@RequestHeader(name = "Wave-Signature", required = false) String header, @RequestBody byte[] raw) {
        String body = new String(raw, UTF_8);
        if (!signature.isValid(header, body)) throw new BusinessException(HttpStatus.UNAUTHORIZED, "Signature refusée");
        var message = json.readValue(body, Message.class);
        if (message.type() != null && message.type().startsWith("checkout.session.") && message.data() != null && message.data().id() != null) payments.announced(message.data().id());
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Message(String type, Data data) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Data(String id) {}
}
