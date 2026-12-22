import type { Metadata } from 'next';
import Link from 'next/link';
import { CountdownPill, EventLink, EventThumb } from '@/components/EventCard';
import { Icon } from '@/components/Icon';
import { TabBar } from '@/components/TabBar';
import { getEvents } from '@/lib/api';
import { todayInDakar } from '@/lib/dates';
import { sortByDate, toCard } from '@/lib/events';

export const metadata: Metadata = { title: 'Mes événements · Xew' };

export default async function EventsScreen({ searchParams }: { searchParams: Promise<{ quand?: string }> }) {
  const past = (await searchParams).quand === 'passes';
  const today = todayInDakar();
  const events = sortByDate(await getEvents()).map((e) => toCard(e, today)).filter((e) => e.past === past);
  if (past) events.reverse();
  return (
    <>
      <main className="screen events">
        <h1>Mes événements</h1>
        <nav className="filters" aria-label="Filtrer">
          <Link href="/evenements" aria-current={past ? undefined : 'page'}>À venir</Link>
          <Link href="/evenements?quand=passes" aria-current={past ? 'page' : undefined}>Passés</Link>
        </nav>
        {events.map((e) => (
          <EventLink key={e.id} event={e} className="event">
            <EventThumb event={e} />
            <span className="event-text">
              <strong>{e.title}</strong>
              <small>{e.summary}</small>
              <span><CountdownPill event={e} /><em className={e.published ? 'online' : ''}>{e.published ? 'En ligne' : 'Continuer'}</em></span>
            </span>
          </EventLink>
        ))}
        {!events.length && <p className="empty">{past ? 'Aucun événement passé.' : 'Aucun événement pour l’instant.'}</p>}
        <Link href="/bientot" className="primary"><Icon name="plus" weight={2.2} />Nouvel événement</Link>
      </main>
      <TabBar active="evenements" />
    </>
  );
}
