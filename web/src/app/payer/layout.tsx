import '@fontsource-variable/outfit';
import '@fontsource/young-serif';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import styles from './payer.module.css';

/** Qui a ce lien peut payer : il ne doit sortir pas dans Google. */
export const metadata: Metadata = { title: 'Payer ma fête · Xew', robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: '#f3efe6' };

export default function PayLayout({ children }: { children: ReactNode }) {
  return <div className={styles.page}>{children}</div>;
}
