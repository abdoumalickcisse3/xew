import type { components } from './api-schema';
import { API_URL } from './config';

type Schemas = components['schemas'];
export type User = Schemas['UserResponse'];
export type Language = User['language'];
export type ConversationState = Schemas['ConversationState'];
export type EventResponse = Schemas['EventResponse'];

const TOO_WEAK = 'La connexion est trop faible. Réessaie dans un instant.';

/** Une réponse d'erreur du serveur. Son message est écrit pour la personne qui utilise Xew. */
export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

/** Ce qu'on montre à la personne, même quand le réseau n'a rien répondu. */
export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : TOO_WEAK);

let token: string | null = null;
let onExpired = () => {};
/** La session donne son jeton ici, et apprend ici que le serveur ne le veut plus. */
export function connectSession(next: string | null, expired: () => void) {
  token = next;
  onExpired = expired;
}

async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const sent = token;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 10_000);
  try {
    const r = await fetch(`${API_URL}/api/v1${path}`, {
      method,
      headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...(sent && { Authorization: `Bearer ${sent}` }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: stop.signal,
    });
    const text = await r.text();
    if (r.ok) return (text ? JSON.parse(text) : undefined) as T;
    if (r.status === 401 && sent && sent === token) onExpired();
    throw new ApiError(r.status, problemDetail(text) ?? TOO_WEAK);
  } finally {
    clearTimeout(timer);
  }
}

function problemDetail(text: string): string | undefined {
  try {
    return JSON.parse(text).detail;
  } catch {
    return undefined;
  }
}

const conversation = (id: string) => `/conversations/${encodeURIComponent(id)}`;

export const requestCode = (body: Schemas['CodeRequest']) => call<Schemas['CodeResponse']>('/auth/codes', 'POST', body);
export const login = (body: Schemas['LoginRequest']) => call<Schemas['LoginResponse']>('/auth/sessions', 'POST', body);
export const logout = () => call<void>('/auth/sessions/current', 'DELETE');
export const getProfile = () => call<User>('/me');
export const updateLanguage = (language: Language) => call<User>('/me', 'PATCH', { language });
export const getEvents = () => call<EventResponse[]>('/events');
/** L'adresse de la page de paiement de cette fête. */
export const getPaymentLink = (id: string) => call<Schemas['PaymentLinkResponse']>(`/events/${encodeURIComponent(id)}/payment`, 'POST');
export const startConversation = (eventId?: string) => call<Schemas['ConnectionResponse']>('/conversations', 'POST', { eventId });
export const reconnectConversation = (id: string) => call<Schemas['ConnectionResponse']>(`${conversation(id)}/connections`, 'POST');
export const executeTool = (id: string, name: string, args: Record<string, unknown> = {}) =>
  call<Schemas['ToolResponse']>(`${conversation(id)}/tools`, 'POST', { name, args });
