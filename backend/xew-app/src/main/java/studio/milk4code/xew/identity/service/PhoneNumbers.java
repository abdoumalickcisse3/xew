package studio.milk4code.xew.identity.service;

import com.google.i18n.phonenumbers.NumberParseException;
import com.google.i18n.phonenumbers.PhoneNumberUtil;
import com.google.i18n.phonenumbers.PhoneNumberUtil.PhoneNumberFormat;
import com.google.i18n.phonenumbers.PhoneNumberUtil.PhoneNumberType;
import java.util.Set;
import studio.milk4code.xew.common.error.BusinessException;

/** « 77 123 45 67 », « 00221771234567 » et « +221 77 123 45 67 » sont la même personne. */
final class PhoneNumbers {
    private static final PhoneNumberUtil UTIL = PhoneNumberUtil.getInstance();
    private static final Set<PhoneNumberType> MOBILE = Set.of(PhoneNumberType.MOBILE, PhoneNumberType.FIXED_LINE_OR_MOBILE);

    private PhoneNumbers() {}

    static String normalize(String input) {
        try {
            var number = UTIL.parse(input, "SN");
            if (UTIL.isValidNumber(number) && MOBILE.contains(UTIL.getNumberType(number))) return UTIL.format(number, PhoneNumberFormat.E164);
        } catch (NumberParseException e) {
            // Même réponse que pour un numéro bien écrit mais inexistant.
        }
        throw BusinessException.invalid("Ce numéro de téléphone n'est pas un numéro de portable valide");
    }
}
