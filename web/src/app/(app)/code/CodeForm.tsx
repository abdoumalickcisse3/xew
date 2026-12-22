'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Keypad } from '@/components/Keypad';
import { confirmCode, resendCode } from '../actions';

const LENGTH = 4;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function CodeForm() {
  const [code, setCode] = useState('');
  const [state, submit, pending] = useActionState(confirmCode, null);
  const [resent, resend, resending] = useActionState(resendCode, null);
  const [wait, setWait] = useState(60);

  // Un code refusé s'efface : la personne retape les quatre chiffres.
  useEffect(() => { if (state?.error) setCode(''); }, [state]);
  useEffect(() => { if (resent?.resendInSeconds) { setWait(resent.resendInSeconds); setCode(''); } }, [resent]);
  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const type = (value: string) => setCode(value.replace(/\D/g, '').slice(0, LENGTH));
  // Le message disparaît dès que la personne retape.
  const error = code ? undefined : (state?.at ?? 0) > (resent?.at ?? 0) ? state?.error : resent?.error;
  return (
    <form action={submit}>
      <label className="code-boxes">
        <input name="code" inputMode="none" autoComplete="one-time-code" autoFocus aria-label="Code à 4 chiffres" value={code} onChange={(e) => type(e.target.value)} />
        {Array.from({ length: LENGTH }, (_, i) => <span key={i} data-active={i === Math.min(code.length, LENGTH - 1)}>{code[i]}</span>)}
      </label>
      <button type="button" className="resend" disabled={wait > 0 || resending} onClick={() => startTransition(resend)}>
        {wait > 0 ? `Renvoyer le code dans ${clock(wait)}` : 'Renvoyer le code'}
      </button>
      <Keypad onKey={(d) => type(code + d)} onErase={() => setCode(code.slice(0, -1))} />
      <p className="error" role="alert" key={state?.at}>{error}</p>
      <button className="primary" disabled={code.length < LENGTH || pending}><Icon name="check" weight={2.2} />{pending ? 'Un instant…' : 'Valider'}</button>
    </form>
  );
}
