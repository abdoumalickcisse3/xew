import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BackHeader } from '@/components/BackHeader';
import { displayPhone } from '@/lib/phone';
import { readPhone } from '@/lib/session';
import { CodeForm } from './CodeForm';

export const metadata: Metadata = { title: 'Le code · Xew' };

export default async function CodeScreen() {
  const phone = await readPhone();
  if (!phone) redirect('/numero');
  return (
    <main className="screen login">
      <BackHeader to="/numero" title="Le code" />
      <p>Tape le code reçu au {displayPhone(phone)}.</p>
      <CodeForm />
    </main>
  );
}
