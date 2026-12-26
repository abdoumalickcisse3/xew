'use client';

import { useEffect, useState } from 'react';

/** Barre du haut : elle prend son fond après l’ouverture et se cache quand on descend. */
export function Header() {
  const [solid, setSolid] = useState(false);
  const [up, setUp] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const follow = () => {
      const past = (document.getElementById('say')?.getBoundingClientRect().top ?? Infinity) < 60;
      setSolid(past);
      setUp(past && scrollY > last && scrollY > 500);
      last = scrollY;
    };
    follow();
    addEventListener('scroll', follow, { passive: true });
    return () => removeEventListener('scroll', follow);
  }, []);
  return (
    <header className={`nav${solid ? ' solid' : ''}${up ? ' up' : ''}`}>
      <a className="brand" href="#top" aria-label="Xew, retour en haut"><svg><use href="#logo"/></svg></a>
      <nav aria-label="Sections">
        <a href="#voix">La voix</a><a href="#styles">Les styles</a><a href="#espace">Avant, après</a><a href="#tarifs">Tarifs</a>
      </nav>
      <a className="btn small" href="/creer">Créer mon invitation</a>
    </header>
  );
}
