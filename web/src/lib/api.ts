import 'server-only';

import { headers } from 'next/headers';
import type { components } from '@/types/api-schema';

type Schemas = components['schemas'];
export type Moment = Schemas['Moment'];
/** Ce que les invités ont le droit de voir. */
export type PublicEvent = Omit<Schemas['PublicEventResponse'], 'memories' | 'words'> & { memories: AlbumPhoto[]; words: GuestWord[] };
/** Une photo souvenir et ses deux adresses : la grande, et la petite des grilles. */
export type AlbumPhoto = Schemas['MemoryPhotoResponse'] & { src: string; small: string };
/** Un mot d'invité, avec l'adresse de sa voix s'il l'a enregistrée. */
export type GuestWord = Schemas['GuestWordResponse'] & { voiceSrc?: string };

/** Une réponse d'erreur du backend. Son message est écrit pour la personne qui utilise Xew. */
export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

type Options = { method?: string; body?: unknown; raw?: { type: string; body: ArrayBuffer }; token?: string };

const API = process.env.XEW_API_URL ?? 'http://localhost:8080';

export async function call<T>(path: string, { method = 'GET', body, raw, token }: Options = {}): Promise<T> {
  // L'adresse de la personne, donnée par Caddy : le backend limite les envois par adresse.
  const from = (await headers()).get('x-forwarded-for');
  const r = await fetch(`${API}/api/v1${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(raw && { 'Content-Type': raw.type }),
      ...(from && { 'X-Forwarded-For': from }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: raw?.body ?? (body === undefined ? undefined : JSON.stringify(body)),
    cache: 'no-store',
    // Une photo passe aussi par un réseau lent.
    signal: AbortSignal.timeout(raw ? 60_000 : 20_000),
  });
  const text = await r.text();
  if (!r.ok) throw new ApiError(r.status, problemDetail(text) ?? `Backend : ${r.status}`);
  return (text ? JSON.parse(text) : undefined) as T;
}

function problemDetail(text: string): string | undefined {
  try {
    return JSON.parse(text).detail;
  } catch {
    return undefined;
  }
}

/** Une photo telle que le backend la garde. */
export const fetchPhoto = (id: string, small = false) => fetch(`${API}/api/v1/public/photos/${encodeURIComponent(id)}?small=${small}`, { cache: 'no-store', signal: AbortSignal.timeout(20_000) });

const publicPath = (slug: string) => `/public/events/${encodeURIComponent(slug)}`;

export const getPublicEvent = (slug: string) => findEvent(publicPath(slug));
/** L'invitation avant sa mise en ligne, avec le lien donné au client. */
export const getPreview = (token: string) => findEvent(`/public/previews/${encodeURIComponent(token)}`);

async function findEvent(path: string): Promise<PublicEvent | null> {
  try {
    const event = await call<Schemas['PublicEventResponse']>(path);
    return {
      ...event,
      photos: event.photos.map((id) => `/photos/${id}`),
      memories: event.memories.map((m) => ({ ...m, src: `/photos/${m.id}`, small: `/photos/${m.id}?petite` })),
      words: event.words.map((w) => ({ ...w, voiceSrc: w.voice ? `/voix/${w.id}` : undefined })),
    };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export const sendGuestReply = (slug: string, body: Schemas['GuestReplyRequest']) => call<void>(`${publicPath(slug)}/replies`, { method: 'POST', body });

/** Une photo ou un mot d'invité, passé au backend sans être ouvert ici. */
export const sendGuestFile = (slug: string, kind: 'memories' | 'words', type: string, body: ArrayBuffer) => call<void>(`${publicPath(slug)}/${kind}`, { method: 'POST', raw: { type, body } });
export const fetchAlbum = (slug: string, signal: AbortSignal) => fetch(`${API}/api/v1${publicPath(slug)}/album`, { cache: 'no-store', signal });
/** Un message vocal de client, réservé à l'équipe Xew. */
export const fetchVoiceNote = (id: string, range: string | null, token: string) => fetch(`${API}/api/v1/admin/voice-notes/${encodeURIComponent(id)}/sound`, { cache: 'no-store', headers: { Authorization: `Bearer ${token}`, ...(range && { Range: range }) }, signal: AbortSignal.timeout(20_000) });
export const fetchVoice = (id: string, range: string | null) => fetch(`${API}/api/v1/public/words/${encodeURIComponent(id)}`, { cache: 'no-store', headers: range ? { Range: range } : {}, signal: AbortSignal.timeout(20_000) });

export type PaymentPage = Schemas['PaymentPageResponse'];
export type PaymentMethod = Schemas['AttemptRequest']['method'];
const paymentPath = (token: string) => `/public/payments/${encodeURIComponent(token)}`;

export async function getPayment(token: string): Promise<PaymentPage | null> {
  try {
    return await call<PaymentPage>(paymentPath(token));
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export const startPayment = (token: string, method: PaymentMethod) => call<PaymentPage>(`${paymentPath(token)}/attempts`, { method: 'POST', body: { method } });
/** « J'ai envoyé l'argent » : l'équipe Xew va vérifier. */
export const announceTransfer = (token: string) => call<PaymentPage>(`${paymentPath(token)}/transfer`, { method: 'POST' });
export const checkPayment = (token: string) => call<PaymentPage>(`${paymentPath(token)}/check`, { method: 'POST' });

/** Le faux opérateur des essais. Le vrai site répond toujours 404. */
export type FakePayment = { method: PaymentMethod; amountXof: number; returnUrl: string; paid: boolean; closed: boolean };
const fakePath = (id: string) => `/public/simulator/${encodeURIComponent(id)}`;

export async function getFakePayment(id: string): Promise<FakePayment | null> {
  try {
    return await call<FakePayment>(fakePath(id));
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export const payFakePayment = (id: string) => call<FakePayment>(`${fakePath(id)}/pay`, { method: 'POST' });
