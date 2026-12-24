import type { components } from './schema';
import { API_URL } from '@/config/urls';

type Schemas = components['schemas'];
export type User = Schemas['UserResponse'];
export type Language = User['language'];
export type ConversationState = Schemas['ConversationState'];
export type EventResponse = Schemas['EventResponse'];
export type GuestReplies = Schemas['GuestReplySummary'];
export type MemoryPhoto = Schemas['MemoryPhotoResponse'];
export type GuestWord = Schemas['GuestWordResponse'];
export type Sections = Schemas['SectionsRequest'];
export type Preview = Schemas['PreviewResponse'];
export type Style = NonNullable<EventResponse['details']['style']>;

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

/** Envoie un fichier. `fetch` ne sait pas le faire sur les téléphones avec Expo, XMLHttpRequest si. */
function send<T>(path: string, body: FormData): Promise<T> {
  const sent = token;
  return new Promise((done, failed) => {
    const r = new XMLHttpRequest();
    r.open('POST', `${API_URL}/api/v1${path}`);
    // Une photo passe aussi par un réseau lent.
    r.timeout = 90_000;
    if (sent) r.setRequestHeader('Authorization', `Bearer ${sent}`);
    r.onload = () => {
      if (r.status >= 200 && r.status < 300) return done(JSON.parse(r.responseText));
      if (r.status === 401 && sent && sent === token) onExpired();
      failed(new ApiError(r.status, problemDetail(r.responseText) ?? TOO_WEAK));
    };
    r.onerror = r.ontimeout = () => failed(new Error('Envoi coupé'));
    r.send(body);
  });
}

const conversation = (id: string) => `/conversations/${encodeURIComponent(id)}`;

export const requestCode = (body: Schemas['CodeRequest']) => call<Schemas['CodeResponse']>('/auth/codes', 'POST', body);
export const login = (body: Schemas['LoginRequest']) => call<Schemas['LoginResponse']>('/auth/sessions', 'POST', body);
export const logout = () => call<void>('/auth/sessions/current', 'DELETE');
export const getProfile = () => call<User>('/me');
export const updateLanguage = (language: Language) => call<User>('/me', 'PATCH', { language });
export const getEvents = () => call<EventResponse[]>('/events');
const event = (id: string) => `/events/${encodeURIComponent(id)}`;
export const getEvent = (id: string) => call<EventResponse>(event(id));
export const getGuestReplies = (id: string) => call<GuestReplies>(`${event(id)}/replies`);
export const saveLocation = (id: string, body: Schemas['LocationRequest']) => call<EventResponse>(`${event(id)}/location`, 'PUT', body);
export const getMap = (id: string) => call<Schemas['MapResponse']>(`${event(id)}/map`);
export const saveStyle = (id: string, style: Style) => call<EventResponse>(`${event(id)}/style`, 'PUT', { style });
/** Ce que Xew a fabriqué, et le lien pour le voir avant la mise en ligne. */
export const getPreview = (id: string) => call<Preview>(`${event(id)}/preview`);
export const publish = (id: string) => call<EventResponse>(`${event(id)}/publish`, 'POST');
export const addPhoto = (id: string, body: FormData) => send<EventResponse>(`${event(id)}/photos`, body);
export const removePhoto = (id: string, photoId: string) => call<EventResponse>(`${event(id)}/photos/${encodeURIComponent(photoId)}`, 'DELETE');
export const getMemories = (id: string) => call<MemoryPhoto[]>(`${event(id)}/memories`);
export const addMemory = (id: string, moment: MemoryPhoto['moment'], body: FormData) => send<MemoryPhoto>(`${event(id)}/memories?moment=${moment}`, body);
export const removeMemory = (id: string, photoId: string) => call<void>(`${event(id)}/memories/${encodeURIComponent(photoId)}`, 'DELETE');
export const approveMemory = (id: string, photoId: string) => call<void>(`${event(id)}/memories/${encodeURIComponent(photoId)}/approval`, 'PUT');
export const getWords = (id: string) => call<GuestWord[]>(`${event(id)}/words`);
export const approveWord = (id: string, wordId: string) => call<void>(`${event(id)}/words/${encodeURIComponent(wordId)}/approval`, 'PUT');
export const removeWord = (id: string, wordId: string) => call<void>(`${event(id)}/words/${encodeURIComponent(wordId)}`, 'DELETE');
export const wordUrl = (wordId: string) => `${API_URL}/api/v1/public/words/${encodeURIComponent(wordId)}`;
export const saveSections = (id: string, body: Sections) => call<EventResponse>(`${event(id)}/sections`, 'PUT', body);
/** `small` pour une grille : la grande image attend qu'on touche la petite. */
export const photoUrl = (photoId: string, small = false) => `${API_URL}/api/v1/public/photos/${encodeURIComponent(photoId)}${small ? '?small=true' : ''}`;
/** L'adresse de la page de paiement de cette fête. */
export const getPaymentLink = (id: string) => call<Schemas['PaymentLinkResponse']>(`${event(id)}/payment`, 'POST');
export const startConversation = (eventId?: string) => call<Schemas['ConnectionResponse']>('/conversations', 'POST', { eventId });
export const reconnectConversation = (id: string) => call<Schemas['ConnectionResponse']>(`${conversation(id)}/connections`, 'POST');
export const executeTool = (id: string, name: string, args: Record<string, unknown> = {}) =>
  call<Schemas['ToolResponse']>(`${conversation(id)}/tools`, 'POST', { name, args });
