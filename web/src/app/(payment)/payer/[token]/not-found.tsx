import styles from '../payer.module.css';

export default function UnknownPayment() {
  return (
    <main className={styles.screen}>
      <div className={styles.header}><div><h1>Ce lien de paiement n’existe pas</h1><p>Ouvre-le de nouveau depuis l’application Xew.</p></div></div>
    </main>
  );
}
