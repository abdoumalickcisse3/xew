'use client';

import { useActionState } from 'react';
import type { PublicEvent } from '@/lib/api';
import { hostsOf } from './hosts';
import { submitReply } from '@/app/(invitation)/i/[slug]/actions';

const upTo = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => <option key={i}>{from + i}</option>);

export function GuestReplyForm({ slug, event }: { slug: string; event?: Pick<PublicEvent, 'type' | 'names' | 'birthday'> }) {
  const [result, submit, pending] = useActionState(submitReply.bind(null, slug), null);
  const { child, parentsStay, allergies } = event?.birthday ?? {};
  if (result?.ok) return <p className="msg" role="status" style={{ fontSize: 22 }}>{result.message}</p>;
  return (
    <form action={submit}>
      <label>Votre nom<input name="name" required maxLength={80} autoComplete="name" placeholder="Prénom et nom" /></label>
      <div className="choice" role="radiogroup" aria-label="Présence">
        <label><input type="radio" name="attending" value="yes" defaultChecked /> Je serai là</label>
        <label><input type="radio" name="attending" value="no" /> Je ne pourrai pas</label>
      </div>
      {child ? (
        <>
          <label className="coming">Nombre d’enfants<select name="children">{upTo(1, 6)}</select></label>
          {parentsStay && <label className="coming">Nombre d’adultes qui restent<select name="adults">{upTo(0, 4)}</select></label>}
        </>
      ) : <label>Nombre de personnes<select name="partySize">{upTo(1, 5)}</select></label>}
      {allergies && <label className="coming">Une allergie ?<input name="allergies" maxLength={200} placeholder="Arachide, lait, œufs… ou laissez vide" /></label>}
      <label>Un mot pour {hostsOf(event)}<textarea name="message" rows={3} maxLength={500} placeholder="Facultatif" /></label>
      <small className="kept">Votre réponse{allergies ? ', allergie comprise,' : ''} est gardée pour la famille. <a href="/confidentialite" target="_blank" rel="noopener" style={{ color: 'inherit' }}>En savoir plus</a></small>
      <button className="send" disabled={pending}>{pending ? 'Envoi…' : 'Envoyer ma réponse'}</button>
      <p className="msg erreur" role="alert">{result?.message}</p>
    </form>
  );
}
