export default function Introuvable() {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', textAlign: 'center', padding: 24, background: '#F3EFE6', color: '#0A3338', fontFamily: 'Georgia, serif' }}>
      <h1 style={{ fontSize: 32, fontWeight: 400 }}>Cette invitation n’existe pas</h1>
      <p style={{ fontSize: 18 }}>Vérifie le lien, ou demande-le à la personne qui t’a invité.</p>
    </main>
  );
}
