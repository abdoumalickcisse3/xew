package studio.milk4code.xew.payment.domain;

public enum PaymentMethod {
    WAVE("Wave"), ORANGE_MONEY("Orange Money");

    private final String label;

    PaymentMethod(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
