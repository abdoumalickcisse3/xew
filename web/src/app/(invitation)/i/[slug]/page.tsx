import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getPublicEvent } from '@/lib/api';
import { longDate } from '@/lib/dates';
import { titleOf } from '@/lib/title';
import { templateOf } from '@/templates';

type Props = { params: Promise<{ slug: string }> };
const event = cache(getPublicEvent);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await event((await params).slug);
  if (!e) return { title: 'Invitation introuvable' };
  const date = e.moments.find((m) => m.main)?.date;
  const title = titleOf(e);
  const description = `Vous êtes invités${date ? ` · ${longDate(date)}` : ''}`;
  // Une invitation se partage par son lien : elle ne doit pas sortir dans Google.
  return {
    // WhatsApp et les autres demandent une adresse complète pour montrer la photo du lien.
    metadataBase: new URL(process.env.XEW_WEB_URL ?? 'http://localhost:3000'),
    title, description, robots: { index: false, follow: false }, openGraph: { title, description, images: e.photos.slice(0, 1) },
  };
}

export default async function PageInvitation({ params }: Props) {
  const e = await event((await params).slug);
  if (!e) notFound();
  const { Site } = templateOf(e);
  return <Site event={e} />;
}
