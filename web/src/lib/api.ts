import 'server-only';

import { headers } from 'next/headers';
import type { components } from './api-schema';

type Schemas = components['schemas'];
export type Moment = Schemas['Moment'];
/** Ce que les invités ont le droit de voir. */
export type PublicEvent = Schemas['PublicEventResponse'];

const url = (slug: string, path = '') =>
  `${process.env.XEW_API_URL ?? 'http://localhost:8080'}/api/v1/public/events/${encodeURIComponent(slug)}${path}`;

export async function getPublicEvent(slug: string): Promise<PublicEvent | null> {
  const r = await fetch(url(slug), { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Backend : ${r.status}`);
  return r.json();
}

export async function sendGuestReply(slug: string, reply: Schemas['GuestReplyRequest']) {
  // L'adresse de l'invité, donnée par Caddy : le backend limite les envois par adresse.
  const from = (await headers()).get('x-forwarded-for');
  const r = await fetch(url(slug, '/replies'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(from && { 'X-Forwarded-For': from }) },
    body: JSON.stringify(reply),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`Backend : ${r.status}`);
}
