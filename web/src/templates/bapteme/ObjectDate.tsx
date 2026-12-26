'use client';

import { type ReactNode, useState } from 'react';
import { Arrow, Finger } from '../shared/Guide';

/** L'objet du modèle posé devant la date : l'invité le touche, il tourne et la laisse voir. */
export function ObjectDate({ image, hint, date, children }: { image: string; hint: string; date: string; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <div className={shown ? 'secret done' : 'secret'}>
      <button
        type="button" className="object" aria-label="Voir la date" disabled={shown}
        onClick={(e) => { setShown(true); e.currentTarget.dispatchEvent(new CustomEvent('revealed', { bubbles: true })); }}
      >
        <img src={image} alt="" />
        {!shown && <Finger />}
      </button>
      <time className="hidden-date" aria-hidden={!shown}>{date}</time>
      {!shown && <div className="reveal"><Arrow /><p>{hint}</p></div>}
      <div className="after" inert={!shown}>{children}</div>
    </div>
  );
}
