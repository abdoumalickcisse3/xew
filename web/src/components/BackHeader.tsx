import Link from 'next/link';
import { Icon } from './Icon';

export function BackHeader({ to, title }: { to: string; title: string }) {
  return (
    <header className="back-header">
      <Link href={to} aria-label="Retour"><Icon name="back" size={26} weight={2.2} /></Link>
      <h1>{title}</h1>
    </header>
  );
}
