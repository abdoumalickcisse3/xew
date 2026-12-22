import { notFound, redirect } from 'next/navigation';
import { getFakePayment, payFakePayment } from '@/lib/api';
import { fcfa } from '@/lib/payment';
import styles from '../../payer.module.css';

/** La fausse page de l'opérateur, pour les essais. Sur le vrai site, elle n'existe pas. */
export default async function FakeOperatorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payment = await getFakePayment(id);
  if (!payment) notFound();
  async function pay() {
    'use server';
    redirect((await payFakePayment(id)).returnUrl);
  }
  return (
    <main className={styles.screen}>
      <p className={styles.trial}>Faux opérateur : aucun argent n’est pris.</p>
      <section className={`${styles.operator} ${styles[payment.method]}`}>
        <span className={styles.big} aria-hidden>{payment.method === 'WAVE' ? 'W' : 'OM'}</span>
        <strong className={styles.amount}>{fcfa(payment.amountXof)}</strong>
        <p>{payment.closed ? 'Ce paiement est fermé.' : 'Xew demande ce paiement.'}</p>
      </section>
      {!payment.closed && <form action={pay}><button className={styles.button}>Confirmer</button></form>}
      <a className={`${styles.button} ${styles.light}`} style={{ marginTop: 12 }} href={payment.returnUrl}>Revenir sans payer</a>
    </main>
  );
}
