'use client';

import { useActionState, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Keypad } from '@/components/Keypad';
import { VoiceButton } from '@/components/VoiceButton';
import type { Language } from '@/lib/api';
import { formatPhone, nationalDigits } from '@/lib/phone';
import { sendCode } from '../actions';

export function PhoneForm({ language }: { language: Language }) {
  const [digits, setDigits] = useState('');
  const [state, submit, pending] = useActionState(sendCode, null);
  return (
    <form action={submit}>
      <label className="phone-field">
        <span>+221</span>
        {/* inputMode none : nos touches remplacent le clavier du téléphone, sans bloquer le remplissage automatique. */}
        <input name="phone" type="tel" inputMode="none" autoComplete="tel-national" aria-label="Ton numéro de téléphone" placeholder="77 123 45 67"
          value={formatPhone(digits)} onChange={(e) => setDigits(nationalDigits(e.target.value))} />
      </label>
      <VoiceButton clip="numero" language={language} className="listen"><Icon name="speaker" size={22} />Écouter l’aide</VoiceButton>
      <Keypad onKey={(d) => setDigits((n) => nationalDigits(n + d))} onErase={() => setDigits((n) => n.slice(0, -1))} />
      <p className="error" role="alert" key={state?.at}>{state?.error}</p>
      <button className="primary" disabled={digits.length < 9 || pending}>
        <Icon name="whatsapp" weight={2.2} />{pending ? 'Envoi…' : 'Recevoir le code'}
      </button>
    </form>
  );
}
