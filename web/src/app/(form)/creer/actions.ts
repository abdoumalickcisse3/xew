'use server';

import { ApiError, announceTransfer, getPayment } from '@/lib/api';
import * as api from '@/lib/customer';
import type { Files, Party, Payable, Replies, Sheet } from '@/lib/customer';
import { customerToken, forgetCustomer, rememberCustomer } from '@/lib/session';

/** Une fête, avec son paiement quand le prix est accepté. */
export type Opened = { party: Party; pay?: Payable };
export type Failure = { error: string; /** Il faut redonner son numéro. */ expired?: boolean; missing?: boolean };
type Result<T> = Promise<(T & { error?: undefined; expired?: undefined; missing?: undefined }) | (Failure & { [K in keyof T]?: undefined })>;

/** Les messages du serveur sont écrits pour la personne. Le reste devient une phrase simple. */
async function attempt<T>(work: () => Promise<T>): Result<T> {
  try {
    return (await work()) as never;
  } catch (e) {
    if (e instanceof ApiError && e.status < 500) return { error: e.message, missing: e.status === 404 } as never;
    if (e instanceof ApiError && e.status === 503) return { error: e.message } as never;
    return { error: 'La connexion est trop faible. Tes réponses sont gardées, réessaie dans un instant.' } as never;
  }
}

async function connected<T>(work: (token: string) => Promise<T>): Result<T> {
  const token = await customerToken();
  const again = { error: 'Redonne ton numéro pour continuer. Tes réponses sont gardées.', expired: true } as never;
  if (!token) return again;
  return attempt(async () => {
    try {
      return await work(token);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 401)) throw e;
      await forgetCustomer().catch(() => {});
      return again;
    }
  });
}

export const askCode = async (phone: string) => attempt(async () => ({ code: await api.askCode(phone) }));

export const login = async (phone: string, code: string) => attempt(async () => {
  const session = await api.openSession(phone, code);
  await rememberCustomer(session.token, session.expiresAt);
  return { parties: await api.listParties(session.token) };
});

export async function logout() {
  const token = await customerToken();
  if (token) await api.closeSession(token).catch(() => {});
  await forgetCustomer();
}

const withPayment = async (token: string, party: Party): Promise<Opened> => ({ party, pay: party.acceptedXof || party.paidXof ? await api.getPayable(token, party.id) : undefined });

export const parties = async () => connected(async (token) => ({ parties: await api.listParties(token) }));
export const open = async (id: string) => connected(async (token) => ({ opened: await withPayment(token, await api.getParty(token, id)) }));
export const save = async (id: string | undefined, sheet: Sheet) => connected(async (token) => ({ party: await api.saveParty(token, id, sheet) }));
/** Le client a relu sa fiche et accepté le prix affiché. */
export const agree = async (id: string, priceXof: number) => connected(async (token) => ({ opened: await withPayment(token, await api.agreeToPrice(token, id, priceXof)) }));

export const readPayment = async (token: string) => attempt(async () => ({ page: await getPayment(token) }));
export const announce = async (token: string) => attempt(async () => ({ page: await announceTransfer(token) }));

export const locate = async (id: string, where: { position?: { lat: number; lon: number }; link?: string }) => connected(async (token) => ({ party: await api.locateParty(token, id, where) }));
export const reveal = async (id: string, names: string[]) => connected(async (token) => ({ party: await api.reveal(token, id, names) }));
/** Efface la fête, le site, les photos et les réponses. */
export const erase = async (id: string) => connected(async (token) => { await api.eraseParty(token, id); return { erased: true }; });
export const removePhoto = async (id: string, photo: string) => connected(async (token) => ({ party: await api.removePhoto(token, id, photo) }));

export type Ready = { party: Party; files: Files };
/** Met le site en ligne, s'il y en a un, et donne de quoi ouvrir les fichiers. */
export const finish = async (id: string) => connected(async (token): Promise<Ready> => {
  const party = await api.getParty(token, id);
  const online = party.status !== 'PUBLISHED' && party.details.deliverables?.includes('SITE') ? await api.publishParty(token, id) : party;
  return { party: online, files: await api.getFiles(token, id) };
});

export type FromGuest = { id: string; kind: 'memories' | 'words'; name: string; message: string; voice: boolean };
export type Guests = { replies: Replies; waiting: FromGuest[] };
/** Les réponses des invités, et ce qu'ils ont envoyé qui attend l'accord de la famille. */
export const guests = async (id: string, souvenirs: boolean) => connected(async (token): Promise<Guests> => {
  const [replies, photos, words] = await Promise.all([api.getReplies(token, id), souvenirs ? api.getMemories(token, id) : [], souvenirs ? api.getWords(token, id) : []]);
  return {
    replies,
    waiting: [
      ...photos.filter((p) => !p.approved).map((p) => ({ id: p.id, kind: 'memories' as const, name: p.guestName ?? '', message: '', voice: false })),
      ...words.filter((w) => !w.approved).map((w) => ({ id: w.id, kind: 'words' as const, name: w.name, message: w.message, voice: w.voice })),
    ],
  };
});
export const decide = async (id: string, item: Pick<FromGuest, 'id' | 'kind'>, keep: boolean) => connected(async (token) => {
  await api.decide(token, id, item.kind, item.id, keep);
  return { done: true };
});
