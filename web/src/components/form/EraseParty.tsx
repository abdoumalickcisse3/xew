'use client';

import { useState } from 'react';
import { erase } from '@/app/(form)/creer/actions';
import type { Party } from '@/lib/customer';

/** Effacer sa fête. Il faut le redire une fois : rien ne la ramène. */
export function EraseParty({ party, onExpired, onErased }: { party: Party; onExpired: () => void; onErased: () => void }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const yes = async () => {
    setBusy(true);
    const answer = await erase(party.id).catch(() => ({ error: 'La connexion est trop faible. Réessaie dans un instant.', expired: false }));
    if (answer.expired) return onExpired();
    if (answer.error === undefined) return onErased();
    setBusy(false);
    setError(answer.error);
  };
  if (!asking) return <p className="fine"><button type="button" className="quiet" onClick={() => setAsking(true)}>Effacer cette fête</button></p>;
  return (
    <div className="erase" role="group" aria-label="Effacer cette fête">
      <strong>Tout effacer pour toujours ?</strong>
      <p>{party.status === 'PUBLISHED' && 'Le lien de tes invités ne s’ouvrira plus. '}La fiche, les photos et les réponses disparaissent.{party.paidXof != null && ' Le paiement n’est pas remboursé.'}</p>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="pair"><button type="button" className="ghost" disabled={busy} onClick={() => { setAsking(false); setError(''); }}>Garder ma fête</button><button type="button" className="ghost danger" disabled={busy} onClick={() => void yes()}>{busy ? 'Un instant…' : 'Oui, effacer'}</button></div>
    </div>
  );
}
