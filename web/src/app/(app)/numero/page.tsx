import type { Metadata } from 'next';
import { BackHeader } from '@/components/BackHeader';
import { readLanguage } from '@/lib/session';
import { PhoneForm } from './PhoneForm';

export const metadata: Metadata = { title: 'Ton numéro · Xew' };

export default async function PhoneScreen() {
  return (
    <main className="screen login">
      <BackHeader to="/langue" title="Ton numéro" />
      <p>On t’envoie un code par SMS ou WhatsApp.</p>
      <PhoneForm language={await readLanguage()} />
    </main>
  );
}
