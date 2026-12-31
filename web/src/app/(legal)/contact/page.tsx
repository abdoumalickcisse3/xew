import type { Metadata } from 'next';
import { contact } from '@/lib/contact';

export const metadata: Metadata = { title: 'Contact · Xew', description: 'Écrire à l’équipe Xew.' };

export default function ContactPage() {
  const { phone, email, whatsApp, company } = contact();
  return (
    <>
      <h1>Écris-nous</h1>
      <p>Pour une commande, garde ta référence près de toi : elle commence par XEW.</p>
      {phone && <a className="cta" href={whatsApp}>WhatsApp au {phone}</a>}
      {email && <a className="ghost" href={`mailto:${email}`}>{email}</a>}
      <a className="ghost" href="/creer">Laisser un message vocal</a>
      <h2>Qui est derrière Xew</h2>
      <p>{company || 'Milk4Code, à Dakar, Sénégal.'}</p>
    </>
  );
}
