'use server';

import { sendGuestReply } from '@/lib/api';

export type ReplyResult = { ok: boolean; message: string } | null;

export async function submitReply(slug: string, _previous: ReplyResult, form: FormData): Promise<ReplyResult> {
  const name = String(form.get('name') ?? '').trim();
  // À la fête d'un enfant, on compte les enfants et les adultes à part.
  const children = Number(form.get('children') ?? 0);
  const partySize = Number(form.get('partySize') ?? children + Number(form.get('adults') ?? 0)) || 1;
  if (!name) return { ok: false, message: 'Écrivez votre nom, puis réessayez.' };
  try {
    const attending = form.get('attending') === 'yes';
    await sendGuestReply(slug, { name, attending, partySize, children, allergies: String(form.get('allergies') ?? ''), message: String(form.get('message') ?? '') });
    return { ok: true, message: attending ? `Merci ${name}, votre présence est notée !` : `Merci ${name}, votre réponse est notée.` };
  } catch {
    return { ok: false, message: 'Votre réponse n’est pas partie. Vérifiez votre connexion, puis réessayez.' };
  }
}
