import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPreview } from '@/lib/api';
import { IvoireEtOr } from '@/templates/ivoire-et-or/IvoireEtOr';

export const metadata: Metadata = { title: 'Aperçu de ton invitation', robots: { index: false, follow: false } };

/** Le vrai site, vu par le client avant de le publier. */
export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const event = await getPreview((await params).token);
  // Seul le mariage a un modèle de site, et il lui faut une date et un lieu.
  if (event?.type !== 'WEDDING') notFound();
  return <IvoireEtOr event={event} preview />;
}
