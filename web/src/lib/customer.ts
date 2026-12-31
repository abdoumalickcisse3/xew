import 'server-only';

import type { components } from '@/types/api-schema';
import { call, getPayment, type PaymentPage } from './api';

type Schemas = components['schemas'];
export type Party = Schemas['EventResponse'];
export type Sheet = Schemas['EventDetails'];
export type Files = Schemas['PreviewResponse'];
export type Replies = Schemas['GuestReplySummary'];
export type Payable = { token: string; page: PaymentPage };
export type Order = Schemas['OrderResponse'];
export type VoiceNote = Schemas['VoiceNoteResponse'];

const at = (id: string) => `/events/${encodeURIComponent(id)}`;

export const askCode = (phone: string) => call<Schemas['CodeResponse']>('/auth/codes', { method: 'POST', body: { phone, language: 'FR' } });
export const openSession = (phone: string, code: string) => call<Schemas['LoginResponse']>('/auth/sessions', { method: 'POST', body: { phone, code, language: 'FR' } });
export const closeSession = (token: string) => call<void>('/auth/sessions/current', { method: 'DELETE', token });

export const listParties = (token: string) => call<Party[]>('/events', { token });
export const getParty = (token: string, id: string) => call<Party>(at(id), { token });
export const saveParty = (token: string, id: string | undefined, sheet: Sheet) => call<Party>(id ? at(id) : '/events', { method: id ? 'PUT' : 'POST', body: sheet, token });
export const eraseParty = (token: string, id: string) => call<void>(at(id), { method: 'DELETE', token });
export const agreeToPrice = (token: string, id: string, priceXof: number) => call<Party>(`${at(id)}/price`, { method: 'POST', body: { priceXof }, token });
export const publishParty = (token: string, id: string) => call<Party>(`${at(id)}/publish`, { method: 'POST', token });
export const locateParty = (token: string, id: string, body: Schemas['LocationRequest']) => call<Party>(`${at(id)}/location`, { method: 'PUT', body, token });
export const addPhoto = (token: string, id: string, type: string, body: ArrayBuffer) => call<Party>(`${at(id)}/photos`, { method: 'POST', raw: { type, body }, token });
export const removePhoto = (token: string, id: string, photo: string) => call<Party>(`${at(id)}/photos/${encodeURIComponent(photo)}`, { method: 'DELETE', token });
export const reveal = (token: string, id: string, names: string[]) => call<Party>(`${at(id)}/reveal`, { method: 'POST', body: { names }, token });
export const getFiles = (token: string, id: string) => call<Files>(`${at(id)}/preview`, { token });
export const getReplies = (token: string, id: string) => call<Replies>(`${at(id)}/replies`, { token });
export const getMemories = (token: string, id: string) => call<Schemas['MemoryPhotoResponse'][]>(`${at(id)}/memories`, { token });
export const getWords = (token: string, id: string) => call<Schemas['GuestWordResponse'][]>(`${at(id)}/words`, { token });
export const decide = (token: string, id: string, kind: 'memories' | 'words', item: string, keep: boolean) =>
  call<void>(`${at(id)}/${kind}/${encodeURIComponent(item)}${keep ? '/approval' : ''}`, { method: keep ? 'PUT' : 'DELETE', token });

/** La page de paiement d'une fête dont le prix est accepté. */
export async function getPayable(token: string, id: string): Promise<Payable> {
  const link = await call<Schemas['PaymentLinkResponse']>(`${at(id)}/payment`, { method: 'POST', token });
  return { token: link.token, page: (await getPayment(link.token))! };
}

export const sendVoiceNote = (type: string, body: ArrayBuffer) => call<void>('/public/voice-notes', { method: 'POST', raw: { type, body } });

export const listOrders = (team: string) => call<Order[]>('/admin/orders', { token: team });
export const moneyReceived = (team: string, id: string, amountXof: number) => call<Order>(`/admin/orders/${encodeURIComponent(id)}/received`, { method: 'POST', body: { amountXof }, token: team });
export const moneyNotFound = (team: string, id: string) => call<Order>(`/admin/orders/${encodeURIComponent(id)}/not-found`, { method: 'POST', token: team });
const note = (id: string) => `/admin/voice-notes/${encodeURIComponent(id)}`;
export const listVoiceNotes = (team: string) => call<VoiceNote[]>('/admin/voice-notes', { token: team });
export const getVoiceNote = (team: string, id: string) => call<VoiceNote>(note(id), { token: team });
export const removeVoiceNote = (team: string, id: string) => call<void>(note(id), { method: 'DELETE', token: team });
export const fillSheet = (team: string, id: string, sheet: Sheet) => call<Schemas['SheetSentResponse']>(`${note(id)}/event`, { method: 'POST', body: sheet, token: team });
