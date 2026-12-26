package studio.milk4code.xew.payment.controller;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.payment.dto.request.ReceivedRequest;
import studio.milk4code.xew.payment.dto.response.OrderResponse;
import studio.milk4code.xew.payment.service.OrderService;

/** Réservé à l'équipe Xew : SecurityConfig ferme tout /admin. */
@RestController
@RequestMapping("/api/v1/admin/orders")
class OrderController {
    private final OrderService orders;

    OrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping
    List<OrderResponse> list() {
        return orders.list();
    }

    @PostMapping("/{eventId}/received")
    OrderResponse received(@PathVariable UUID eventId, @Valid @RequestBody ReceivedRequest request) {
        return orders.received(eventId, request.amountXof());
    }

    @PostMapping("/{eventId}/not-found")
    OrderResponse notFound(@PathVariable UUID eventId) {
        return orders.notFound(eventId);
    }
}
