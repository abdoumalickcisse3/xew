'use client';

import { useEffect, useState } from 'react';

export function CompteARebours({ jusqua }: { jusqua: string }) {
  // Vide au départ : le serveur et le téléphone n'ont pas la même seconde.
  const [reste, setReste] = useState<number | null>(null);
  useEffect(() => {
    const calculer = () => setReste(Math.max(0, Math.floor((Date.parse(jusqua) - Date.now()) / 1000)));
    calculer();
    const t = setInterval(calculer, 1000);
    return () => clearInterval(t);
  }, [jusqua]);

  if (reste === 0) return <div className="cd"><div style={{ gridColumn: '1 / -1' }}><b>C’est le grand jour !</b></div></div>;
  const s = reste ?? 0;
  const parts = [[Math.floor(s / 86400), 'Jours'], [Math.floor((s % 86400) / 3600), 'Heures'], [Math.floor((s % 3600) / 60), 'Min'], [s % 60, 'Sec']] as const;
  return (
    <div className="cd">
      {parts.map(([n, nom]) => <div key={nom}><b>{reste === null ? '··' : String(n).padStart(2, '0')}</b><small>{nom}</small></div>)}
    </div>
  );
}
