'use client';

import { type ReactNode, useState } from 'react';
import { Arrow, Finger } from '../shared/Guide';

const IMG = '/templates/moucharabieh';

/** Une fenêtre aux volets ajourés : l'invité la touche, les volets s'ouvrent et la date apparaît dans le soleil. */
export function ShutterDate({ date, children }: { date: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [year, month, day] = date.split(' ').reverse();

  return (
    <div className={open ? 'window done' : 'window'}>
      <div className="bay">
        <span className="sky" />
        <time className="hidden-date" aria-hidden={!open}><b>{day}</b> {month} <i>{year}</i></time>
        <img src={`${IMG}/fenetre.webp`} alt="" loading="lazy" />
        <button
          type="button" className="shutters" aria-label="Voir la date" disabled={open}
          onClick={(e) => { setOpen(true); e.currentTarget.dispatchEvent(new CustomEvent('revealed', { bubbles: true })); }}
        >
          <span><img src={`${IMG}/volet.webp`} alt="" loading="lazy" /></span>
          <span className="right"><img src={`${IMG}/volet.webp`} alt="" loading="lazy" /></span>
          {!open && <Finger />}
        </button>
      </div>
      {!open && <div className="reveal"><Arrow /><p>Ouvrez la fenêtre pour découvrir la date</p></div>}
      <div className="after" inert={!open}>{children}</div>
    </div>
  );
}
