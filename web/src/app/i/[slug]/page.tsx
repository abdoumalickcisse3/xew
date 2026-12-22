import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { lireFete } from '@/lib/api';
import { dateLongue } from '@/lib/dates';
import { IvoireEtOr } from '@/modeles/ivoire-et-or/IvoireEtOr';

type Props = { params: Promise<{ slug: string }> };
const fete = cache(lireFete);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await fete((await params).slug);
  if (!f) return { title: 'Invitation introuvable' };
  const date = f.moments.find((m) => m.principal)?.date;
  const title = f.noms.map((n) => n.split(' ')[0]).join(' & ');
  const description = `Vous êtes invités${date ? ` · ${dateLongue(date)}` : ''}`;
  // Une invitation se partage par son lien : elle ne doit pas sortir dans Google.
  return { title, description, robots: { index: false, follow: false }, openGraph: { title, description, images: f.photos.slice(0, 1) } };
}

export default async function PageInvitation({ params }: Props) {
  const f = await fete((await params).slug);
  if (!f) notFound();
  return <IvoireEtOr fete={f} />;
}
