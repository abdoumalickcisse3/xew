import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Xew', description: 'Raconte ta fête, Xew crée ton invitation.' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function Racine({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
