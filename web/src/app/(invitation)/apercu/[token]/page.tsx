import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPreview, type PublicEvent } from '@/lib/api';
import { hasTemplate, templateOf } from '@/templates';

const isPhase = (p?: string): p is PublicEvent['phase'] => p === 'BEFORE' || p === 'DURING' || p === 'AFTER';

export const metadata: Metadata = { title: 'Aperçu de ton invitation', robots: { index: false, follow: false } };

/** Le vrai site, vu par le client avant de le publier. */
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ phase?: string }> }) {
  const event = await getPreview((await params).token);
  if (!event || !hasTemplate(event)) notFound();
  const { Site } = templateOf(event);
  // Le client peut aussi voir à l'avance la page du jour de la fête et celle d'après.
  const { phase } = await searchParams;
  return <Site event={isPhase(phase) ? { ...event, phase } : event} preview />;
}
