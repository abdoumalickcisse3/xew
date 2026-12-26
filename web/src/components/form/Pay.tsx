'use client';

import { useEffect, useRef, useState } from 'react';
import { announce, readPayment } from '@/app/(form)/creer/actions';
import type { Payable } from '@/lib/customer';
import { money } from './sheet';
import { I, whatsApp } from './ui';

type Props = { pay: Payable; onChange: (pay: Payable) => void; onSent?: () => void };

/** L'argent envoyé de téléphone à téléphone : le numéro, le montant exact et la référence. Sert au client et au proche qui paie pour lui. */
export function Transfer({ pay, onChange, onSent, share = true }: Props & { share?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const { transfer, amountXof, methods } = pay.page;
  if (!amountXof) return <p className="err">Le prix a changé. Reviens à ta fiche pour l’accepter.</p>;
  const path = `/payer/${pay.token}`;
  if (!transfer) {
    return methods.length ? <a className="cta" href={path}>Payer {money(amountXof)}</a> : <p className="fine">Le paiement n’est pas encore ouvert. Ta fiche est gardée, et tu recevras un message.</p>;
  }
  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {
      setCopied('');
    }
  };
  const sent = async () => {
    setBusy(true);
    const { page, error: problem } = await announce(pay.token);
    setBusy(false);
    setError(problem ?? '');
    if (!page) return;
    onChange({ ...pay, page });
    onSent?.();
  };
  const ask = () => whatsApp(`Salam, peux-tu payer l’invitation pour moi ? C’est ${money(amountXof)} avec Wave, au ${transfer.phone}. Référence : ${transfer.reference}. Tout est ici : ${location.origin}${path}`);
  return (
    <>
      {transfer.notFound && <p className="err" role="status">Nous ne trouvons pas encore ton argent. Vérifie dans Wave qu’il est bien parti au bon numéro, puis touche « J’ai envoyé l’argent ».</p>}
      <div className="wave">
        <div><small>Au numéro</small><strong>{transfer.phone}</strong>{transfer.name && <em>{transfer.name}</em>}<button type="button" onClick={() => void copy('phone', transfer.phone.replace(/\s/g, ''))}><I n={copied === 'phone' ? 'check' : 'copy'} />{copied === 'phone' ? 'Copié' : 'Copier'}</button></div>
        <div><small>Montant exact</small><strong>{money(amountXof)}</strong></div>
        <div><small>{share ? 'Ta référence' : 'La référence'}</small><strong>{transfer.reference}</strong><em>Garde-la, elle nous aide à te retrouver.</em></div>
      </div>
      {transfer.link && <a className="ghost" href={transfer.link} target="_blank" rel="noopener noreferrer"><I n="next" />Ouvrir Wave avec le montant</a>}
      {share && <button type="button" className="ghost" onClick={() => window.open(ask(), '_blank', 'noopener')}><I n="send" />Demander à un proche de payer</button>}
      <div className="foot">{error && <p className="err" role="alert">{error}</p>}<button type="button" className="cta" disabled={busy} onClick={() => void sent()}>{busy ? 'Un instant…' : 'J’ai envoyé l’argent'}</button></div>
    </>
  );
}

const EVERY = 8000;
/** Regarde de temps en temps si l'équipe a confirmé, tant que la page est ouverte. Une réponse demandée depuis l'écran d'avant (`where`) est oubliée. */
export function useConfirmation({ pay, onChange }: { pay?: Payable; onChange: (pay: Payable) => void }, where: string | false) {
  const latest = useRef(onChange);
  useEffect(() => { latest.current = onChange; });
  const token = pay?.token;
  useEffect(() => {
    if (!where || !token) return;
    let alive = true;
    const look = async () => {
      if (document.hidden) return;
      const { page } = await readPayment(token).catch(() => ({ page: null }));
      if (page && alive) latest.current({ token, page });
    };
    const timer = setInterval(look, EVERY);
    document.addEventListener('visibilitychange', look);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [where, token]);
}
