import { Outfit, Young_Serif } from 'next/font/google';
import type { ReactNode } from 'react';
import './app.css';

const text = Outfit({ subsets: ['latin', 'latin-ext'], variable: '--text' });
const title = Young_Serif({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--title' });

export default function AppLayout({ children }: { children: ReactNode }) {
  return <div className={`app ${text.variable} ${title.variable}`}>{children}</div>;
}
