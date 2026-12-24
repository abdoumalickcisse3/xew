'use client';

import { type ReactNode, useState } from 'react';
import { Arrow, Finger } from '../shared/Guide';

const IMG = '/templates/nuit-des-lanternes';

/** Une lanterne éteinte : l'invité la touche, elle s'allume et la date apparaît dans sa lumière. */
export function LanternDate({ date, children }: { date: string; children: ReactNode }) {
  const [lit, setLit] = useState(false);
  const [year, ...rest] = date.split(' ').reverse();

  return (
    <div className={lit ? 'beam done' : 'beam'}>
      <span className="halo" aria-hidden="true" />
      <button
        type="button" className="light" aria-label="Voir la date" disabled={lit}
        onClick={(e) => { setLit(true); e.currentTarget.dispatchEvent(new CustomEvent('revealed', { bubbles: true })); }}
      >
        <img src={`${IMG}/lanterne-off.webp`} alt="" />
        <img className="lit" src={`${IMG}/lanterne-on.webp`} alt="" />
        {!lit && <Finger />}
      </button>
      <div className="pool">
        <time className="hidden-date" aria-hidden={!lit}>{rest.reverse().join(' ')}<b> {year}</b></time>
        {!lit && <div className="reveal"><Arrow /><p>Touchez la lanterne pour découvrir la date</p></div>}
      </div>
      <div className="after" inert={!lit}>{children}</div>
    </div>
  );
}
