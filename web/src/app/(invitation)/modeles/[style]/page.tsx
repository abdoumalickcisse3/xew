import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_MODELS, partyOf, RELIGIONS, type Religion, type Style } from '@/components/form/sheet';
import type { PublicEvent } from '@/lib/api';
import { templateOf } from '@/templates';

export const metadata: Metadata = { title: 'Un modèle d’invitation · Xew', robots: { index: false, follow: false } };

/** Un modèle à essayer comme un invité, avec une famille inventée. Aucune réponse n'est envoyée. */
export default async function ModelPage({ params, searchParams }: { params: Promise<{ style: string }>; searchParams: Promise<{ ceremonie?: string; prenom?: string }> }) {
  const { style } = await params;
  const { ceremonie, prenom } = await searchParams;
  const chosen = ALL_MODELS.find((m) => m.style === style);
  if (!chosen) notFound();
  const religion: Religion = ceremonie && ceremonie in RELIGIONS ? (ceremonie as Religion) : 'MUSLIM';
  const event = sample(chosen.style, religion, prenom === 'secret');
  const { Site } = templateOf(event);
  return <Site event={event} preview />;
}

/** Une fête dans deux mois, pour que le compte à rebours vive toujours. */
function sample(style: Style, religion: Religion, secret: boolean): PublicEvent {
  const day = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  const common = { slug: 'modele', religion, style, site: true, phase: 'BEFORE', keepsMemories: false, openToGuests: false } as const;
  const lists = { photos: [], memories: [], words: [], story: [], dress: [] };
  if (partyOf(style) === 'BAPTISM') {
    const muslim = religion !== 'CHRISTIAN';
    return {
      ...common, ...lists, type: 'BAPTISM', names: secret ? [] : ['Mariama'],
      baby: { gender: 'GIRL', parents: ['Awa Diop', 'Modou Fall'], sponsors: muslim ? ['Aïssatou Ndiaye'] : ['Jean Mendy', 'Rose Sarr'], secret },
      moments: [
        { name: muslim ? 'Cérémonie du prénom' : 'Messe de baptême', main: true, date: day, time: '10:00', place: muslim ? 'Sacré-Cœur 3, Dakar' : 'Église, Sacré-Cœur' },
        { name: muslim ? 'Déjeuner' : 'Repas', main: false, date: day, time: '14:00', place: 'Sacré-Cœur 3, Dakar' },
        ...(muslim ? [{ name: 'Après-midi des femmes', main: false, date: day, time: '17:00', place: 'Sacré-Cœur 3, Dakar' }] : []),
      ],
    };
  }
  const ceremony = { MUSLIM: { name: 'Takk', place: 'Mosquée, Sacré-Cœur 3' }, CHRISTIAN: { name: 'Messe', place: 'Église, Sacré-Cœur' }, OTHER: { name: 'Cérémonie', place: 'Mairie, Dakar' } }[religion];
  return {
    ...common, ...lists, type: 'WEDDING', names: ['Khady', 'Ibrahima'],
    moments: [{ ...ceremony, main: false, date: day, time: '14:00' }, { name: 'Réception', main: true, date: day, time: '19:30', place: 'Les Almadies, Dakar' }],
  };
}
