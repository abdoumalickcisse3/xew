// Les dates arrivent sous la forme 2027-02-20 et les heures sous la forme 17:00.
// Dakar est à UTC+0 toute l'année : on calcule donc tout en UTC, quel que soit le téléphone de l'invité.
const enUtc = (date: string) => new Date(`${date}T00:00:00Z`);
const ecrire = (date: string, options: Intl.DateTimeFormatOptions) => {
  const t = new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(enUtc(date));
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const dateLongue = (date: string) => ecrire(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const dateCourte = (date: string) => ecrire(date, { day: 'numeric', month: 'long' });
export const jourSemaine = (date: string) => ecrire(date, { weekday: 'long' });
export const mois = (date: string) => ecrire(date, { month: 'long', year: 'numeric' });
export const numeroDuJour = (date: string) => date.slice(8);
export const heureLisible = (heure: string) => heure.replace(':', ' h ').replace(' 00', '');

/** Le mois de la date, semaine commençant le lundi. Les cases vides valent null. */
export function calendrier(date: string): (string | null)[] {
  const [a, m] = date.split('-').map(Number) as [number, number];
  const vides = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7;
  const jours = new Date(Date.UTC(a, m, 0)).getUTCDate();
  return [...Array<null>(vides).fill(null), ...Array.from({ length: jours }, (_, i) => `${date.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)];
}

/** Lien « ajouter à mon agenda » : à l'heure dite si on la connaît, sinon toute la journée. */
export function lienAgenda(titre: string, date: string, heure: string | null, lieu: string) {
  const debut = new Date(`${date}T${heure ?? '00:00'}:00Z`);
  const fin = new Date(debut.getTime() + (heure ? 4 : 24) * 3_600_000);
  const ecrit = (d: Date) => (heure ? d.toISOString().replace(/[-:]|\.\d{3}/g, '') : d.toISOString().slice(0, 10).replaceAll('-', ''));
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: titre, dates: `${ecrit(debut)}/${ecrit(fin)}`, location: lieu })}`;
}
