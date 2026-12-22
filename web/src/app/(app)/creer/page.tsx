import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getEvents, getProfile } from '@/lib/api';
import { Talk } from './Talk';
import { EVENT_TYPES } from './choices';

export const metadata: Metadata = { title: 'Xew IA' };

type Props = { searchParams: Promise<{ fete?: string; type?: string }> };

export default async function TalkScreen({ searchParams }: Props) {
  const { fete, type } = await searchParams;
  // Vérifie aussi que la personne est connectée avant de lui montrer le micro.
  const [user, events] = await Promise.all([getProfile(), getEvents()]);
  const event = events.find((e) => e.id === fete);
  if (fete && !event) notFound();
  return <Talk language={user.language} event={event ? { id: event.id, details: event.details, missing: event.missing, priceXof: event.priceXof ?? 0 } : undefined} choice={EVENT_TYPES.find((t) => t.slug === type)?.name} />;
}
