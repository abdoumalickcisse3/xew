'use server';

import { ApiError, checkPayment, getPayment, type PaymentMethod, type PaymentPage, startPayment } from '@/lib/api';

export type Answer = { page?: PaymentPage; error?: string };

async function answer(ask: () => Promise<PaymentPage | null>): Promise<Answer> {
  try {
    return { page: (await ask()) ?? undefined };
  } catch (e) {
    return { error: e instanceof ApiError && e.status !== 500 ? e.message : 'La connexion est trop faible. Réessaie dans un instant.' };
  }
}

export const start = async (token: string, method: PaymentMethod) => answer(() => startPayment(token, method));
/** « J'ai payé » : le serveur va demander à l'opérateur. */
export const check = async (token: string) => answer(() => checkPayment(token));
/** Lecture simple, pour voir arriver la confirmation toute seule. */
export const read = async (token: string) => answer(() => getPayment(token));
