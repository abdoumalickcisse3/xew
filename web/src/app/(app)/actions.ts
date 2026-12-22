'use server';

import { redirect } from 'next/navigation';
import { ApiError, login, logout, requestCode, updateLanguage } from '@/lib/api';
import { nationalDigits } from '@/lib/phone';
import { closeSession, openSession, readLanguage, readPhone, readToken, saveLanguage, savePhone } from '@/lib/session';

/** `at` change à chaque réponse : deux erreurs identiques de suite restent deux événements. */
export type FormState = { error?: string; resendInSeconds?: number; at: number } | null;

const failure = (e: unknown): FormState => {
  if (!(e instanceof ApiError) || e.status >= 500 && e.status !== 503) console.error(e);
  return { error: e instanceof ApiError ? e.message : 'La connexion est trop faible. Réessaie dans un instant.', at: Date.now() };
};

export async function chooseLanguage(form: FormData) {
  const language = form.get('language') === 'FR' ? 'FR' : 'WO';
  await saveLanguage(language);
  const token = await readToken();
  const known = token ? await updateLanguage(token, language).catch(() => null) : null;
  redirect(known ? '/profil' : '/numero');
}

export async function sendCode(_previous: FormState, form: FormData): Promise<FormState> {
  const digits = nationalDigits(String(form.get('phone') ?? ''));
  try {
    const { phone } = await requestCode({ phone: `+221${digits}`, language: await readLanguage() });
    await savePhone(phone);
  } catch (e) {
    return failure(e);
  }
  redirect('/code');
}

export async function resendCode(): Promise<FormState> {
  const phone = await readPhone();
  if (!phone) redirect('/numero');
  try {
    const { resendInSeconds } = await requestCode({ phone, language: await readLanguage() });
    return { resendInSeconds, at: Date.now() };
  } catch (e) {
    return failure(e);
  }
}

export async function confirmCode(_previous: FormState, form: FormData): Promise<FormState> {
  const phone = await readPhone();
  if (!phone) redirect('/numero');
  const language = await readLanguage();
  try {
    const { token, expiresAt, user } = await login({ phone, code: String(form.get('code') ?? ''), language });
    // La personne vient de choisir sa langue : ce choix compte plus que celui de sa dernière visite.
    if (user.language !== language) await updateLanguage(token, language);
    await openSession(token, expiresAt);
  } catch (e) {
    return failure(e);
  }
  redirect('/accueil');
}

export async function signOut() {
  const token = await readToken();
  // Même si le backend ne répond pas, ce téléphone est déconnecté.
  if (token) await logout(token).catch((e) => console.error(e));
  await closeSession();
  redirect('/langue');
}
