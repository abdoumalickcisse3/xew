'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { PaymentMethod, PaymentPage } from '@/lib/api';
import { fcfa, included } from '@/lib/payment';
import styles from '../payer.module.css';
import { type Answer, check, read, start } from './actions';

const OPERATORS = { WAVE: { name: 'Wave', short: 'W' }, ORANGE_MONEY: { name: 'Orange Money', short: 'OM' } } as const;
const APP = 'xew://evenements';

export function Checkout({ token, initial }: { token: string; initial: PaymentPage }) {
  const [page, setPage] = useState(initial);
  const [method, setMethod] = useState<PaymentMethod | undefined>(initial.attempt?.method ?? initial.methods[0]);
  const [choosing, setChoosing] = useState(!initial.attempt);
  const [message, setMessage] = useState('');
  const [busy, run] = useTransition();
  const waiting = page.status === 'TO_PAY' && !choosing && page.attempt;

  const learn = ({ page: next, error }: Answer) => {
    if (next) setPage(next);
    setMessage(error ?? '');
    return next;
  };

  // La confirmation arrive au serveur : la page la montre d'elle-même, surtout au retour de l'application Wave.
  const sleeping = useRef(false);
  useEffect(() => {
    if (!waiting) return;
    const look = async () => {
      if (document.hidden || sleeping.current) return;
      sleeping.current = true;
      const { page: next } = await read(token).catch((): Answer => ({}));
      sleeping.current = false;
      if (next) setPage(next);
    };
    const timer = setInterval(look, 4000);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [token, waiting]);

  const pay = (chosen: PaymentMethod) => run(async () => {
    setMethod(chosen);
    if (learn(await start(token, chosen))?.attempt) setChoosing(false);
  });
  const verify = () => run(async () => {
    const next = learn(await check(token));
    if (next?.status !== 'TO_PAY') return;
    if (next.attempt) setMessage(`${OPERATORS[next.attempt.method].name} n’a pas encore confirmé. Si tu viens de payer, attends quelques secondes.`);
    else {
      setMessage('Ce paiement n’a pas abouti. Tu peux recommencer.');
      setChoosing(true);
    }
  });

  if (page.status === 'PAID') return <Success />;
  const trial = page.simulated && <p className={styles.trial}>Essai : aucun argent n’est pris.</p>;
  const error = message && <p role="alert" className={styles.message}>{message}</p>;

  if (page.status === 'NOT_AGREED' || page.amountXof == null) {
    return (
      <main className={styles.screen}>
        <div className={styles.header}><div><h1>Ta formule a changé</h1><p>Reviens parler avec Xew pour accepter le nouveau prix.</p></div></div>
        <a className={`${styles.button} ${styles.bottom}`} href={APP}>Revenir dans Xew<Icon name="back" /></a>
      </main>
    );
  }

  if (waiting) {
    const { name, short } = OPERATORS[waiting.method];
    const other = page.methods.find((m) => m !== waiting.method);
    return (
      <main className={styles.screen}>
        {trial}
        <div className={styles.header}>
          <button type="button" className={styles.back} aria-label="Retour" onClick={() => setChoosing(true)}><Icon name="back" size={26} /></button>
          <h1>Paiement {name}</h1>
        </div>
        <section className={`${styles.operator} ${styles[waiting.method]}`}>
          <span className={styles.big} aria-hidden>{short}</span>
          <strong className={styles.amount}>{fcfa(page.amountXof)}</strong>
          <p>Ouvre {name} et confirme le paiement.</p>
          <span className={styles.dots} aria-hidden><i /><i /><i /></span>
        </section>
        {error}
        {/* Un vrai lien : l'application de l'opérateur ne s'ouvre pas autrement sur tous les téléphones. */}
        <a className={`${styles.button} ${styles.dark}`} href={waiting.launchUrl}>Ouvrir {name}<Icon name="link" /></a>
        <button type="button" className={styles.button} disabled={busy} onClick={verify}>J’ai payé<Icon name="check" /></button>
        {other && <button type="button" className={styles.other} disabled={busy} onClick={() => pay(other)}>Payer avec {OPERATORS[other].name} à la place</button>}
      </main>
    );
  }

  return (
    <main className={styles.screen}>
      {trial}
      <div className={styles.header}>
        <a className={styles.back} href={APP} aria-label="Revenir dans Xew"><Icon name="back" size={26} /></a>
        <div><h1>Payer ma formule</h1><p>Le prix que tu as accepté avec Xew</p></div>
      </div>
      <section className={styles.formula}>
        <h2>Ta formule<span className={styles.price}>{fcfa(page.amountXof)}</span></h2>
        <p>{included(page)}<span className={styles.tick}><Icon name="check" size={16} /></span></p>
      </section>
      {page.methods.length > 0 && (
        <fieldset className={styles.methods}>
          <legend>Payer avec</legend>
          <div>
            {page.methods.map((m) => (
              <label key={m} className={styles.method}>
                <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} />
                <span className={`${styles.mark} ${styles[m]}`} aria-hidden>{OPERATORS[m].short}</span>{OPERATORS[m].name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <p className={styles.info}><Icon name="lock" weight={1.8} />{page.methods.length ? 'Paiement direct, sans carte bancaire.' : 'Le paiement n’est pas encore ouvert. Ta fête est gardée.'}</p>
      {error}
      {method && page.methods.length > 0 && <button type="button" className={`${styles.button} ${styles.bottom}`} disabled={busy} onClick={() => pay(method)}>{busy ? 'Un instant…' : `Payer ${fcfa(page.amountXof)}`}</button>}
    </main>
  );
}

const Success = () => (
  <div className={styles.success}>
    <main className={styles.screen}>
      <span className={styles.round}><Icon name="check" size={60} /></span>
      <h1>Jërëjëf !</h1>
      <p>Ton paiement est bien reçu. Reviens dans l’application pour continuer ta fête.</p>
      <a className={`${styles.button} ${styles.light} ${styles.bottom}`} href={APP}>Aller à mon événement<Icon name="next" /></a>
    </main>
  </div>
);
