'use server';

import { ApiError, executeTool, reconnectConversation, startConversation } from '@/lib/api';

type Result<T> = { value: T } | { error: string };

// Une erreur levée ici arriverait vide au téléphone : on renvoie son message.
async function result<T>(call: Promise<T>): Promise<Result<T>> {
  try {
    return { value: await call };
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message };
    // redirect() passe par une erreur : Next.js doit la recevoir.
    if (e instanceof Error && 'digest' in e) throw e;
    console.error(e);
    return { error: 'La connexion est trop faible. Réessaie dans un instant.' };
  }
}

export const start = async (eventId?: string) => result(startConversation(eventId));
export const reconnect = async (id: string) => result(reconnectConversation(id));
export const execute = async (id: string, name: string, args: Record<string, unknown> = {}) =>
  result(executeTool(id, { name, args }));
