// Les dates arrivent sous la forme 2027-02-20.
// Dakar est à UTC+0 toute l'année : on calcule donc tout en UTC, quel que soit le réglage du téléphone.
const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (date: string, options: Intl.DateTimeFormatOptions) => {
  const t = new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(toUtc(date));
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Samedi 20 février 2027 */
export const longDate = (date: string) => format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
/** 2 janv. 2027 */
export const mediumDate = (date: string) => format(date, { day: 'numeric', month: 'short', year: 'numeric' });
/** 02 · 01 · 2027 */
export const shortDate = (date: string) => date.split('-').reverse().join(' · ');
/** Aujourd'hui à Dakar, sous la forme 2027-02-20. */
export const todayInDakar = () => new Date().toISOString().slice(0, 10);
export const daysUntil = (date: string, today: string) => Math.round((toUtc(date).getTime() - toUtc(today).getTime()) / 86_400_000);
