'use client';

import { type ReactNode, useState } from 'react';
import { Arrow, Finger } from '../shared/Guide';

const IMG = '/templates/coffret-nacre';

/** La date dans un médaillon d'or que l'invité ouvre d'un toucher. */
export function LocketDate({ date, children }: { date: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [year, ...rest] = date.split(' ').reverse();

  return (
    <div className={open ? 'locket done' : 'locket'}>
      <div className="stage">
        <img src={`${IMG}/medaillon.webp`} alt="" />
        <time className="hidden-date" aria-hidden={!open}>{rest.reverse().join(' ')}<b> {year}</b></time>
        <button
          type="button" className="face" aria-label="Voir la date" disabled={open}
          onClick={(e) => { setOpen(true); e.currentTarget.dispatchEvent(new CustomEvent('revealed', { bubbles: true })); }}
        >
          <img src={`${IMG}/couvercle.webp`} alt="" />
          <span />
        </button>
        {!open && <Finger />}
      </div>
      {!open && <div className="reveal"><Arrow /><p>Touchez le médaillon pour découvrir la date</p></div>}
      <div className="after" inert={!open}>{children}</div>
    </div>
  );
}
