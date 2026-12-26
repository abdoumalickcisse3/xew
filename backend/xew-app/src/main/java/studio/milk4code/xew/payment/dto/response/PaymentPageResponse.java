package studio.milk4code.xew.payment.dto.response;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.Set;
import studio.milk4code.xew.event.api.EventDetails.Deliverable;
import studio.milk4code.xew.payment.domain.PaymentMethod;

/** Ce que voit une personne qui a le lien : la formule et le prix, rien sur la fête ni sur le client. */
public record PaymentPageResponse(
        @NotNull Status status,
        Integer amountXof,
        @NotNull Set<Deliverable> deliverables,
        @NotNull Boolean memories,
        @NotNull List<PaymentMethod> methods,
        OpenAttempt attempt,
        /** Absent quand Xew ne reçoit pas d'argent de téléphone à téléphone. */
        Transfer transfer,
        @NotNull Boolean simulated) {

    /** NOT_AGREED : la formule a changé depuis l'accord, le prix doit être accepté de nouveau. */
    public enum Status { TO_PAY, PAID, NOT_AGREED }

    /** Où envoyer l'argent soi-même. `link` ouvre Wave avec le montant, quand Xew en a un. */
    public record Transfer(@NotNull String phone, String name, String link, @NotNull String reference, @NotNull Boolean sent, @NotNull Boolean notFound) {}

    /** Un paiement déjà commencé chez l'opérateur, à reprendre au même endroit. */
    public record OpenAttempt(@NotNull PaymentMethod method, @NotNull String launchUrl) {}
}
