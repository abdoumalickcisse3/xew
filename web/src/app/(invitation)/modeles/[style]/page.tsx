import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MODELS, RELIGIONS, type Religion } from '@/components/form/sheet';
import type { PublicEvent } from '@/lib/api';
import { templateOf } from '@/templates';

export const metadata: Metadata = { title: 'Un modèle d’invitation · Xew', robots: { index: false, follow: false } };

/** Un modèle à essayer comme un invité, avec des mariés inventés. Aucune réponse n'est envoyée. */
export default async function ModelPage({ params, searchParams }: { params: Promise<{ style: string }>; searchParams: Promise<{ ceremonie?: string }> }) {
  const { style } = await params;
  const { ceremonie } = await searchParams;
  const chosen = MODELS.find((m) => m.style === style);
  if (!chosen) notFound();
  const religion: Religion = ceremonie && ceremonie in RELIGIONS ? (ceremonie as Religion) : 'MUSLIM';
  const event = sample(chosen.style, religion);
  const { Site } = templateOf(event);
  return <Site event={event} preview />;
}

/** Une fête dans deux mois, pour que le compte à rebours vive toujours. */
function sample(style: PublicEvent['style'], religion: Religion): PublicEvent {
  const day = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  const ceremony = { MUSLIM: { name: 'Takk', place: 'Mosquée, Sacré-Cœur 3' }, CHRISTIAN: { name: 'Messe', place: 'Église, Sacré-Cœur' }, OTHER: { name: 'Cérémonie', place: 'Mairie, Dakar' } }[religion];
  return {
    slug: 'modele', type: 'WEDDING', religion, style, names: ['Khady', 'Ibrahima'], site: true, phase: 'BEFORE', keepsMemories: false, openToGuests: false,
    moments: [{ ...ceremony, main: false, date: day, time: '14:00' }, { name: 'Réception', main: true, date: day, time: '19:30', place: 'Les Almadies, Dakar' }],
    photos: [], memories: [], words: [], story: [], dress: [],
  };
}
