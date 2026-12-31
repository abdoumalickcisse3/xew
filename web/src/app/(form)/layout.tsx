import '@fontsource-variable/outfit';
import '@fontsource/young-serif';
import '@/components/form/form.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Créer mon invitation · Xew', description: 'Réponds à quelques questions, choisis ton modèle, et Xew fabrique ton invitation de mariage, de baptême ou d’anniversaire.' };
export const viewport: Viewport = { themeColor: '#f3efe6' };

export default function FormLayout({ children }: { children: ReactNode }) {
  return <div className="xf">{children}</div>;
}
