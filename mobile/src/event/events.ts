import type { EventResponse } from '@/api';
import { daysUntil, mediumDate } from '@/lib/dates';

const TYPES = { WEDDING: 'Mariage', BAPTISM: 'Baptême', BIRTHDAY: 'Anniversaire', OTHER: 'Fête' } as const;

export type EventCard = {
  id: string;
  slug: string;
  type: keyof typeof TYPES;
  title: string;
  initials: string;
  /** « Mariage · 2 janv. 2027 » */
  summary: string;
  published: boolean;
  /** Le prix est accepté, il reste à payer. */
  toPay: boolean;
  paid: boolean;
  past: boolean;
  countdown: string | null;
};

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

export const firstNames = (names?: string[]) => (names ?? []).map(firstName).filter(Boolean);
/** « M&F », ou « … » tant qu'on ne connaît personne. */
export const initialsOf = (names?: string[]) => firstNames(names).map((n) => n.charAt(0).toUpperCase()).join('&') || '…';

/** Ce qu'une carte montre d'une fête, même quand la fiche est encore presque vide. */
export function toCard({ id, slug, status, details, acceptedXof, paidXof }: EventResponse, today: string): EventCard {
  const type = details.type ?? 'OTHER';
  const names = firstNames(details.names);
  const date = details.moments?.find((m) => m.main)?.date;
  const days = date ? daysUntil(date, today) : null;
  const people = names.join(' & ');
  // « Baptême d’Awa », « Anniversaire de Modou » : le h muet et le y ne s'élident pas dans nos prénoms.
  const ofPeople = `${/^[aeiouàâéèêëîïôöùûü]/i.test(people) ? 'd’' : 'de '}${people}`;
  return {
    id,
    slug,
    type,
    title: !people ? `${TYPES[type]} à compléter` : type === 'BAPTISM' || type === 'BIRTHDAY' ? `${TYPES[type]} ${ofPeople}` : people,
    initials: initialsOf(details.names),
    summary: [TYPES[type], date ? mediumDate(date) : 'date à préciser'].join(' · '),
    published: status === 'PUBLISHED',
    toPay: acceptedXof != null && paidXof == null,
    paid: paidXof != null,
    past: days !== null && days < 0,
    countdown: days === null || days < 0 ? null : days === 0 ? 'Jour J' : `J-${days}`,
  };
}

/** La plus proche d'abord. Les fêtes sans date viennent après, les plus récentes en tête. */
export function sortByDate(events: EventResponse[]) {
  const date = (e: EventResponse) => e.details.moments?.find((m) => m.main)?.date ?? '9999';
  return [...events].sort((a, b) => date(a).localeCompare(date(b)) || b.createdAt.localeCompare(a.createdAt));
}
