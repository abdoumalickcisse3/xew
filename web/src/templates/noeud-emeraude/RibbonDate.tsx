'use client';

import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { Arrow, Finger } from '../shared/Guide';

const IMG = '/templates/noeud-emeraude';
/** Tiré sur cette part de la carte, le ruban finit de glisser tout seul. */
const ENOUGH = 0.3;

/** La date sous un ruban de satin que l'invité tire, d'un côté ou de l'autre. Un bouton la montre aussi. */
export function RibbonDate({ date, children }: { date: string; children: ReactNode }) {
  const [shift, setShift] = useState(0);
  const [gone, setGone] = useState<-1 | 0 | 1>(0);
  const box = useRef<HTMLDivElement>(null);
  const from = useRef<number>(undefined);

  useEffect(() => {
    if (gone) box.current?.dispatchEvent(new CustomEvent('revealed', { bubbles: true }));
  }, [gone]);

  const drop = () => {
    if (from.current === undefined) return;
    from.current = undefined;
    if (Math.abs(shift) > box.current!.clientWidth * ENOUGH) setGone(shift > 0 ? 1 : -1);
    else setShift(0);
  };
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = e.clientX - shift;
  };

  return (
    <div className={gone ? 'pull done' : 'pull'} ref={box}>
      <div className="stage">
        <time className="hidden-date" aria-hidden={!gone}>{date}</time>
        <div
          className={from.current === undefined ? 'cover loose' : 'cover'} aria-hidden="true"
          style={{ transform: `translateX(${gone ? `${gone * 125}%` : `${shift}px`})` }}
          onPointerDown={grab} onPointerMove={(e) => from.current !== undefined && setShift(e.clientX - from.current)} onPointerUp={drop} onPointerCancel={drop}
        >
          <img src={`${IMG}/bande.webp`} alt="" draggable={false} />
          <img className="handle" src={`${IMG}/noeud.webp`} alt="" draggable={false} />
        </div>
        {!gone && !shift && <Finger gesture="swipe" />}
      </div>
      {!gone && (
        <div className="reveal">
          <Arrow />
          <p>Tirez le ruban pour découvrir la date</p>
          <button type="button" className="line" onClick={() => setGone(1)}>Voir la date</button>
        </div>
      )}
      <div className="after" inert={!gone}>{children}</div>
    </div>
  );
}
