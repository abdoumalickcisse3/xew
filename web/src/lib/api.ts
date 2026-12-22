import 'server-only';

export type Moment = { name: string; main: boolean; date: string | null; time: string | null; place: string | null; landmark: string | null };

/** Ce que les invités ont le droit de voir. Doit rester identique à PublicEventResponse dans le backend. */
export type PublicEvent = {
  slug: string;
  type: 'WEDDING' | 'BAPTISM' | 'BIRTHDAY' | 'OTHER';
  religion: 'MUSLIM' | 'CHRISTIAN' | 'OTHER' | null;
  names: string[];
  moments: Moment[];
  location: { lat: number; lon: number } | null;
  photos: string[];
};

const url = (slug: string, path = '') =>
  `${process.env.XEW_API_URL ?? 'http://localhost:8080'}/api/v1/public/events/${encodeURIComponent(slug)}${path}`;

export async function getPublicEvent(slug: string): Promise<PublicEvent | null> {
  const r = await fetch(url(slug), { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Backend : ${r.status}`);
  return r.json();
}

export async function sendGuestReply(slug: string, reply: { name: string; attending: boolean; partySize: number; message: string }) {
  const r = await fetch(url(slug, '/replies'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reply),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`Backend : ${r.status}`);
}
