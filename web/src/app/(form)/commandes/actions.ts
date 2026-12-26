'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '@/lib/api';
import * as api from '@/lib/customer';
import type { Order, Sheet } from '@/lib/customer';
import { forgetTeam, rememberTeam, teamToken } from '@/lib/session';

const says = (e: unknown) => (e instanceof ApiError && e.status < 500 ? e.message : 'La connexion est trop faible. Réessaie dans un instant.');

export async function enter(_before: string, form: FormData) {
  const key = String(form.get('key') ?? '').trim();
  if (!key) return 'Écris la clé de l’équipe.';
  try {
    await api.listOrders(key);
  } catch (e) {
    return e instanceof ApiError && (e.status === 401 || e.status === 403) ? 'Cette clé n’est pas la bonne.' : says(e);
  }
  await rememberTeam(key);
  redirect('/commandes');
}

export async function leave() {
  await forgetTeam();
  redirect('/commandes');
}

type Answer = { order?: Order; error?: string };
async function asTeam<T>(work: (team: string) => Promise<T>): Promise<T | { error: string }> {
  const team = await teamToken();
  if (!team) return { error: 'Redonne la clé de l’équipe.' };
  try {
    return await work(team);
  } catch (e) {
    return { error: says(e) };
  }
}

export const received = async (id: string, amountXof: number): Promise<Answer> => asTeam(async (team) => ({ order: await api.moneyReceived(team, id, amountXof) }));
export const notFound = async (id: string): Promise<Answer> => asTeam(async (team) => ({ order: await api.moneyNotFound(team, id) }));
export const removeNote = async (id: string): Promise<Answer> => asTeam(async (team) => { await api.removeVoiceNote(team, id); return {}; });
export const sendSheet = async (note: string, sheet: Sheet): Promise<{ sent?: { eventId: string; phone: string; told: boolean }; error?: string }> => asTeam(async (team) => ({ sent: await api.fillSheet(team, note, sheet) }));
