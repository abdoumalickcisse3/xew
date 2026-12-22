import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { readToken } from '@/lib/session';
import { AutoAdvance } from './AutoAdvance';

export default async function Splash() {
  if (await readToken()) redirect('/accueil');
  return (
    <Link href="/langue" className="splash">
      <Logo size={120} />
      <h1>xew</h1>
      <p>Le grand jour, coché.</p>
      <AutoAdvance to="/langue" />
    </Link>
  );
}
