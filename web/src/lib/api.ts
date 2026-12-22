import 'server-only';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { components } from './api-schema';
import { readToken } from './session';

type Schemas = components['schemas'];
export type Moment = Schemas['Moment'];
export type User = Schemas['UserResponse'];
export type Language = User['language'];
export type ConversationState = Schemas['ConversationState'];
export type Connection = Schemas['ConnectionResponse'];
export type ToolResponse = Schemas['ToolResponse'];
export type EventResponse = Schemas['EventResponse'];
/** Ce que les invités ont le droit de voir. */
export type PublicEvent = Schemas['PublicEventResponse'];

/** Une réponse d'erreur du backend. Son message est écrit pour la personne qui utilise Xew. */
export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

type Options = { method?: string; body?: unknown; token?: string };

async function call<T>(path: string, { method = 'GET', body, token }: Options = {}): Promise<T> {
  // L'adresse de la personne, donnée par Caddy : le backend limite les envois par adresse.
  const from = (await headers()).get('x-forwarded-for');
  const r = await fetch(`${process.env.XEW_API_URL ?? 'http://localhost:8080'}/api/v1${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(from && { 'X-Forwarded-For': from }),
      ...(token && { Authorization: `Bearer ${token}` }),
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

/** Appel au nom de la personne connectée. Sans session valable, elle repart à la connexion. */
async function callAsUser<T>(path: string, options: Options = {}): Promise<T> {
  const token = await readToken();
  if (!token) redirect('/langue');
  try {
    return await call<T>(path, { ...options, token });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect('/langue');
    throw e;
  }
}

export const requestCode = (body: Schemas['CodeRequest']) => call<Schemas['CodeResponse']>('/auth/codes', { method: 'POST', body });
export const login = (body: Schemas['LoginRequest']) => call<Schemas['LoginResponse']>('/auth/sessions', { method: 'POST', body });
export const logout = (token: string) => call<void>('/auth/sessions/current', { method: 'DELETE', token });
export const updateLanguage = (token: string, language: Language) => call<User>('/me', { method: 'PATCH', token, body: { language } });
export const getProfile = () => callAsUser<User>('/me');
export const getEvents = () => callAsUser<EventResponse[]>('/events');
export const startConversation = (eventId?: string) => callAsUser<Connection>('/conversations', { method: 'POST', body: { eventId } });
export const reconnectConversation = (id: string) => callAsUser<Connection>(`/conversations/${encodeURIComponent(id)}/connections`, { method: 'POST' });
export const executeTool = (id: string, body: Schemas['ToolRequest']) => callAsUser<ToolResponse>(`/conversations/${encodeURIComponent(id)}/tools`, { method: 'POST', body });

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
