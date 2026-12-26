'use client';

import '@/components/form/form.css';
import { useState } from 'react';
import { Transfer, useConfirmation } from '@/components/form/Pay';
import { money } from '@/components/form/sheet';
import { Brand } from '@/components/form/ui';
import type { PaymentPage } from '@/lib/api';
import { included } from '@/lib/payment';

/** Le proche qui paie pour les mariés, quand l'argent part de téléphone à téléphone. */
export function Relative({ token, initial }: { token: string; initial: PaymentPage }) {
  const [pay, setPay] = useState({ token, page: initial });
  const { status, amountXof, transfer } = pay.page;
  const sent = status === 'TO_PAY' && Boolean(transfer?.sent);
  useConfirmation({ pay, onChange: setPay }, status === 'TO_PAY' && (sent ? 'verifier' : 'payer'));
  return (
    <div className="xf">
      <main className="client">
        <section className="page">
          <header><Brand /></header>
          {status === 'PAID' ? <><h1>Jërëjëf ! Le paiement est bien reçu</h1><p className="sub">Les mariés sont prévenus. Tu peux fermer cette page.</p></>
            : sent ? <><h1>Merci, on vérifie le paiement</h1><p className="sub">Xew regarde les {money(amountXof ?? 0)}, référence {transfer?.reference}. Tu peux fermer cette page, les mariés seront prévenus.</p></>
            : <><h1>Envoie {money(amountXof ?? 0)} avec Wave</h1><p className="sub">Pour leur invitation de mariage : {included(pay.page)}.</p><Transfer pay={pay} onChange={setPay} share={false} /></>}
        </section>
      </main>
    </div>
  );
}
