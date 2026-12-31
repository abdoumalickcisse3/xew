import { contact } from '@/lib/contact';

/** « WhatsApp ou e-mail », selon ce que le serveur connaît. */
export function Reach() {
  const { phone, email, whatsApp } = contact();
  if (!phone && !email) return <>la <a href="/contact">page de contact</a></>;
  return <>{phone && <a href={whatsApp}>WhatsApp au {phone}</a>}{phone && email && ' ou '}{email && <a href={`mailto:${email}`}>{email}</a>}</>;
}
