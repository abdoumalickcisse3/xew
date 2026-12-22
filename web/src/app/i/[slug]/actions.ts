'use server';

import { envoyerReponse } from '@/lib/api';

export type Resultat = { ok: boolean; message: string } | null;

export async function repondre(slug: string, _avant: Resultat, donnees: FormData): Promise<Resultat> {
  const nom = String(donnees.get('nom') ?? '').trim();
  const personnes = Number(donnees.get('personnes') ?? 1);
  if (!nom) return { ok: false, message: 'Écrivez votre nom, puis réessayez.' };
  try {
    const present = donnees.get('presence') === 'oui';
    await envoyerReponse(slug, { nom, present, personnes, message: String(donnees.get('message') ?? '') });
    return { ok: true, message: present ? `Merci ${nom}, votre présence est notée !` : `Merci ${nom}, votre réponse est notée.` };
  } catch {
    return { ok: false, message: 'Votre réponse n’est pas partie. Vérifiez votre connexion, puis réessayez.' };
  }
}
