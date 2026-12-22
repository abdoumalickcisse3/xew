/** Garde les 9 chiffres d'un numéro sénégalais, qu'il soit tapé, collé ou rempli par le téléphone. */
export const nationalDigits = (input: string) => input.replace(/\D/g, '').replace(/^(00)?221(?=\d)/, '').slice(0, 9);

/** 771234567 devient 77 123 45 67, même quand le numéro n'est pas fini. */
export const formatPhone = (digits: string) =>
  [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7)].filter(Boolean).join(' ');

/** +221771234567 devient 77 123 45 67. Un numéro d'un autre pays reste tel quel. */
export const displayPhone = (phone: string) => (phone.startsWith('+221') ? formatPhone(phone.slice(4)) : phone);
