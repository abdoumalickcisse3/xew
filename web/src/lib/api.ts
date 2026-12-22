import 'server-only';

import { headers } from 'next/headers';
import type { components } from './api-schema';

type Schemas = components['schemas'];
export type Moment = Schemas['Moment'];
/** Ce que les invités ont le droit de voir. */
export type PublicEvent = Schemas['PublicEventResponse'];

/** Une réponse d'erreur du backend. Son message est écrit pour la personne qui utilise Xew. */
export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

type Options = { method?: string; body?: unknown };

async function call<T>(path: string, { method = 'GET', body }: Options = {}): Promise<T> {
  // L'adresse de la personne, donnée par Caddy : le backend limite les envois par adresse.
  const from = (await headers()).get('x-forwarded-for');
  const r = await fetch(`${process.env.XEW_API_URL ?? 'http://localhost:8080'}/api/v1${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(from && { 'X-Forwarded-For': from }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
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

const publicPath = (slug: string) => `/public/events/${encodeURIComponent(slug)}`;

export async function getPublicEvent(slug: string): Promise<PublicEvent | null> {
  try {
    return await call<PublicEvent>(publicPath(slug));
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export const sendGuestReply = (slug: string, body: Schemas['GuestReplyRequest']) => call<void>(`${publicPath(slug)}/replies`, { method: 'POST', body });
