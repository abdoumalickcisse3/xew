import { Logo } from '@/components/Logo';

/** Provisoire : le site vitrine prendra cette place. */
export default function Home() {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', justifyItems: 'center', background: '#0e4d55', color: '#e9dcc6', fontFamily: 'system-ui, sans-serif' }}>
      <Logo size={120} />
      <h1 style={{ margin: '20px 0 8px', color: '#f3efe6', fontSize: 48 }}>xew</h1>
      <p style={{ margin: 0 }}>Le grand jour, coché.</p>
    </main>
  );
}
