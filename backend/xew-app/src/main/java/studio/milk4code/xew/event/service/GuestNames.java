package studio.milk4code.xew.event.service;

/** Le prénom qu'un invité laisse avec sa photo ou son mot. */
final class GuestNames {
    private static final int MAX = 40;

    private GuestNames() {}

    static String clean(String name) {
        if (name == null || name.isBlank()) return null;
        String one = name.strip().replaceAll("\\s+", " ");
        return one.length() <= MAX ? one : one.substring(0, MAX).strip();
    }
}
