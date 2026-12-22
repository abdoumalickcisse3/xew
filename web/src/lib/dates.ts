// Les dates arrivent sous la forme 2027-02-20 et les heures sous la forme 17:00.
// Dakar est à UTC+0 toute l'année : on calcule donc tout en UTC, quel que soit le téléphone de l'invité.
const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (date: string, options: Intl.DateTimeFormatOptions) => {
  const t = new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(toUtc(date));
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const longDate = (date: string) => format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const shortDate = (date: string) => format(date, { day: 'numeric', month: 'long' });
export const weekday = (date: string) => format(date, { weekday: 'long' });
export const monthName = (date: string) => format(date, { month: 'long', year: 'numeric' });
export const dayNumber = (date: string) => date.slice(8);
export const readableTime = (time: string) => time.replace(':', ' h ').replace(' 00', '');

/** Le mois de la date, semaine commençant le lundi. Les cases vides valent null. */
export function monthGrid(date: string): (string | null)[] {
  const [a, m] = date.split('-').map(Number) as [number, number];
  const blanks = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(a, m, 0)).getUTCDate();
  return [...Array<null>(blanks).fill(null), ...Array.from({ length: days }, (_, i) => `${date.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)];
}

/** Lien « ajouter à mon agenda » : à l'heure dite si on la connaît, sinon toute la journée. */
export function calendarLink(title: string, date: string, time: string | null | undefined, place: string) {
  const start = new Date(`${date}T${time ?? '00:00'}:00Z`);
  const end = new Date(start.getTime() + (time ? 4 : 24) * 3_600_000);
  const stamp = (d: Date) => (time ? d.toISOString().replace(/[-:]|\.\d{3}/g, '') : d.toISOString().slice(0, 10).replaceAll('-', ''));
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(start)}/${stamp(end)}`, location: place })}`;
}

/** 2 janv. 2027 */
export const mediumDate = (date: string) => format(date, { day: 'numeric', month: 'short', year: 'numeric' });
/** Aujourd'hui à Dakar, sous la forme 2027-02-20. */
export const todayInDakar = () => new Date().toISOString().slice(0, 10);
export const daysUntil = (date: string, today: string) => Math.round((toUtc(date).getTime() - toUtc(today).getTime()) / 86_400_000);
