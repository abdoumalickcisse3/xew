'use client';

import { useActionState } from 'react';
import { repondre } from '@/app/i/[slug]/actions';

export function Reponse({ slug }: { slug: string }) {
  const [resultat, envoyer, enCours] = useActionState(repondre.bind(null, slug), null);
  if (resultat?.ok) return <p className="msg" role="status" style={{ fontSize: 22 }}>{resultat.message}</p>;
  return (
    <form action={envoyer}>
      <label>Votre nom<input name="nom" required maxLength={80} autoComplete="name" placeholder="Prénom et nom" /></label>
      <div className="choice" role="radiogroup" aria-label="Présence">
        <label><input type="radio" name="presence" value="oui" defaultChecked /> Je serai là</label>
        <label><input type="radio" name="presence" value="non" /> Je ne pourrai pas</label>
      </div>
      <label>Nombre de personnes<select name="personnes">{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Un mot pour les mariés<textarea name="message" rows={3} maxLength={500} placeholder="Facultatif" /></label>
      <button className="send" disabled={enCours}>{enCours ? 'Envoi…' : 'Envoyer ma réponse'}</button>
      <p className="msg erreur" role="alert">{resultat?.message}</p>
    </form>
  );
}
