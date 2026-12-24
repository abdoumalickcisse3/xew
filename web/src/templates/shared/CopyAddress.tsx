'use client';

import { useState } from 'react';

export function CopyAddress({ address }: { address: string }) {
  const [message, setMessage] = useState('');
  // Sans accès au presse-papiers, l'adresse s'affiche : l'invité la copie à la main.
  const copy = () => navigator.clipboard.writeText(address).then(() => setMessage('Adresse copiée'), () => setMessage(address));
  return (
    <>
      <button type="button" className="ghost" onClick={copy}>Copier l’adresse</button>
      <span className="copied" role="status">{message}</span>
    </>
  );
}
