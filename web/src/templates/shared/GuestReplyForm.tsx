'use client';

import { useActionState } from 'react';
import type { PublicEvent } from '@/lib/api';
import { hostsOf } from './hosts';
import { submitReply } from '@/app/(invitation)/i/[slug]/actions';

export function GuestReplyForm({ slug, type }: { slug: string; type?: PublicEvent['type'] }) {
  const [result, submit, pending] = useActionState(submitReply.bind(null, slug), null);
  if (result?.ok) return <p className="msg" role="status" style={{ fontSize: 22 }}>{result.message}</p>;
  return (
    <form action={submit}>
      <label>Votre nom<input name="name" required maxLength={80} autoComplete="name" placeholder="Prénom et nom" /></label>
      <div className="choice" role="radiogroup" aria-label="Présence">
        <label><input type="radio" name="attending" value="yes" defaultChecked /> Je serai là</label>
        <label><input type="radio" name="attending" value="no" /> Je ne pourrai pas</label>
      </div>
      <label>Nombre de personnes<select name="partySize">{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Un mot pour {hostsOf(type)}<textarea name="message" rows={3} maxLength={500} placeholder="Facultatif" /></label>
      <button className="send" disabled={pending}>{pending ? 'Envoi…' : 'Envoyer ma réponse'}</button>
      <p className="msg erreur" role="alert">{result?.message}</p>
    </form>
  );
}
