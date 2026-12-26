'use client';

import { useActionState } from 'react';
import { enter } from '@/app/(form)/commandes/actions';
import { Brand } from './ui';

/** La porte des commandes. La clé est celle de l'administration, que le navigateur peut retenir. */
export function Enter() {
  const [error, send, busy] = useActionState(enter, '');
  return (
    <main className="client">
      <form className="page" action={send}>
        <header><Brand /><span>Commandes</span></header>
        <h1>La clé de l’équipe</h1>
        <input type="text" name="user" autoComplete="username" defaultValue="equipe-xew" hidden readOnly />
        <label>Clé<input name="key" type="password" autoComplete="current-password" required /></label>
        <div className="foot">{error && <p className="err" role="alert">{error}</p>}<button className="cta" disabled={busy}>{busy ? 'Un instant…' : 'Voir les commandes'}</button></div>
      </form>
    </main>
  );
}
