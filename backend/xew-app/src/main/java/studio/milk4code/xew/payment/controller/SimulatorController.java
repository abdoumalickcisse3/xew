package studio.milk4code.xew.payment.controller;

import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.payment.provider.Simulator;

/** La fausse page de l'opérateur. N'existe que pendant les essais. */
@Hidden
@RestController
@ConditionalOnBooleanProperty("xew.payment.simulator")
@RequestMapping("/api/v1/public/simulator/{id}")
class SimulatorController {
    private final Simulator simulator;

    SimulatorController(Simulator simulator) {
        this.simulator = simulator;
    }

    @GetMapping
    Simulator.Fake get(@PathVariable String id) {
        return simulator.get(id);
    }

    @PostMapping("/pay")
    Simulator.Fake pay(@PathVariable String id) {
        return simulator.pay(id);
    }
}
