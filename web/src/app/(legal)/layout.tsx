import '@fontsource-variable/outfit';
import '@fontsource/young-serif';
import '@/components/form/form.css';
import './legal.css';
import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { Brand } from '@/components/form/ui';

export const viewport: Viewport = { themeColor: '#f3efe6' };
/** Les coordonnées sont lues sur le serveur en marche, pas au moment de la construction. */
export const dynamic = 'force-dynamic';

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="xf legal">
      <header><a href="/" aria-label="Xew, le site"><Brand /></a></header>
      <main>{children}</main>
      <nav aria-label="Informations"><a href="/confidentialite">Confidentialité</a><a href="/conditions">Conditions de vente</a><a href="/contact">Contact</a></nav>
    </div>
  );
}
