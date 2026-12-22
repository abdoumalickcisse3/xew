'use client';

import { useEffect, useState } from 'react';

export function Countdown({ until }: { until: string }) {
  // Vide au départ : le serveur et le téléphone n'ont pas la même seconde.
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setLeft(Math.max(0, Math.floor((Date.parse(until) - Date.now()) / 1000)));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [until]);

  if (left === 0) return <div className="cd"><div style={{ gridColumn: '1 / -1' }}><b>C’est le grand jour !</b></div></div>;
  const s = left ?? 0;
  const parts = [[Math.floor(s / 86400), 'Jours'], [Math.floor((s % 86400) / 3600), 'Heures'], [Math.floor((s % 3600) / 60), 'Min'], [s % 60, 'Sec']] as const;
  return (
    <div className="cd">
      {parts.map(([n, label]) => <div key={label}><b>{left === null ? '··' : String(n).padStart(2, '0')}</b><small>{label}</small></div>)}
    </div>
  );
}
