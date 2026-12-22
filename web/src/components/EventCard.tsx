import Link from 'next/link';
import type { ReactNode } from 'react';
import type { EventCard } from '@/lib/events';

/** Une fête en ligne ouvre son invitation. Un vrai chargement de page, car chaque modèle a ses propres styles. */
export const EventLink = ({ event, className, children }: { event: EventCard; className: string; children: ReactNode }) =>
  event.published ? <a href={`/i/${event.slug}`} className={className}>{children}</a> : <Link href={`/creer?fete=${event.id}`} className={className}>{children}</Link>;

export const EventThumb = ({ event }: { event: EventCard }) => <span className={`thumb ${event.type.toLowerCase()}`} aria-hidden="true">{event.initials}</span>;

export const CountdownPill = ({ event }: { event: EventCard }) =>
  !event.published ? <span className="pill draft">Brouillon</span> : event.countdown ? <span className="pill">{event.countdown}</span> : null;
