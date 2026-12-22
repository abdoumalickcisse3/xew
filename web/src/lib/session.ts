import 'server-only';

import { cookies } from 'next/headers';
import type { Language } from './api';

// Le jeton reste dans un cookie que le JavaScript de la page ne peut pas lire.
const SESSION = 'xew_session';
const LANGUAGE = 'xew_language';
const PHONE = 'xew_phone';
const base = { httpOnly: true, sameSite: 'lax', path: '/', secure: process.env.NODE_ENV === 'production' } as const;

export const readToken = async () => (await cookies()).get(SESSION)?.value;
export const readPhone = async () => (await cookies()).get(PHONE)?.value;
export const readLanguage = async (): Promise<Language> => ((await cookies()).get(LANGUAGE)?.value === 'FR' ? 'FR' : 'WO');

export async function openSession(token: string, expiresAt: string) {
  const jar = await cookies();
  jar.set(SESSION, token, { ...base, expires: new Date(expiresAt) });
  jar.delete(PHONE);
}

export const closeSession = async () => (await cookies()).delete(SESSION);
export const saveLanguage = async (language: Language) => (await cookies()).set(LANGUAGE, language, { ...base, maxAge: 365 * 86_400 });

/** Le numéro passe de l'écran « Ton numéro » à l'écran « Le code » sans apparaître dans l'adresse. */
export const savePhone = async (phone: string) => (await cookies()).set(PHONE, phone, { ...base, maxAge: 15 * 60 });
