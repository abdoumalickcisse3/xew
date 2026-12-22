'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import { Invitation, type Kind } from './Invitation';
import { isNarrow } from './motion';

const PANELS: { kind: Kind; name: string; see: string; photo: string }[] = [
  { kind: 'musulman', name: 'Mariage musulman', see: 'Voir le mariage musulman', photo: 'Deux mariés sénégalais en tenue blanche se sourient sur un canapé' },
  { kind: 'eglise', name: 'Mariage chrétien', see: 'Voir le mariage chrétien', photo: 'Un couple sort de l’église sous les applaudissements' },
  { kind: 'bapteme', name: 'Baptême', see: 'Voir le baptême', photo: 'Une grand-mère tient un nouveau-né, la jeune maman penchée sur eux' },
  { kind: 'anniv', name: 'Anniversaire', see: 'Voir l’anniversaire', photo: 'Une femme souffle ses bougies entourée de ses amis' },
  { kind: 'diplome', name: 'Sur mesure', see: 'Voir le sur mesure', photo: 'Un jeune diplômé serre sa mère dans ses bras' },
];

/** Les ambiances, en accordéon sur ordinateur et en défilé sur téléphone. */
export function Styles() {
  const [open, setOpen] = useState(0);
  const panels = useRef<HTMLDivElement>(null);
  const move = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(PANELS.length - 1, open + step));
    setOpen(next);
    if (isNarrow()) panels.current?.children[next]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  };
  return (
    <section className="styles" id="styles">
      <div className="head2"><h2>Ta fête garde son propre visage</h2><p>Chaque invitation a ses couleurs, ses lettres et son ambiance. Le nom de Xew reste tout petit, en bas.</p></div>
      <div className="acc" ref={panels} tabIndex={0} role="group" aria-label="Exemples d’invitations" onKeyDown={move}>
        {PANELS.map(({ kind, name, see, photo }, i) => (
          <article key={kind} className={`pan${i === open ? ' on' : ''}`} id={`p-${kind}`} onPointerEnter={(e) => e.pointerType === 'mouse' && !isNarrow() && setOpen(i)}>
            <img src={`/site/${kind}.webp`} alt={photo} loading="lazy" />
            <button type="button" aria-label={see} onClick={() => setOpen(i)} onFocus={() => !isNarrow() && setOpen(i)}>{name}</button>
            <Invitation kind={kind} />
          </article>
        ))}
      </div>
      <p className="fine">Prénoms, dates et invitations d’exemple.</p>
    </section>
  );
}
