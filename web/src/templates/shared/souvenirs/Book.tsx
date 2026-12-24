'use client';

import { type PointerEvent, useRef } from 'react';
import { Finger } from '../Guide';
import type { PieceProps } from './Album';
import { caption, CHAPTERS, type Step } from './steps';

/** Une page tournée au-delà de cette part finit de tourner seule. */
const ENOUGH = 0.18;
/** Assez de feuilles pour tourner vite, sans charger les 200 photos d'un gros album. */
const NEAR = 3;

const Page = ({ step, names }: { step: Step; names: string[] }) => {
  if (step.page === 'title') {
    const c = CHAPTERS.find((x) => x.id === step.chapter)!;
    return <div className="leaf-title"><span className="script">{c.name}</span><i /><p>{c.text}</p></div>;
  }
  if (step.page === 'end') return <div className="leaf-title"><span className="script">Merci</span><i /><p>À vous qui avez rempli ces pages avec nous.</p><span className="caps">{names.join(' & ')}</span></div>;
  return <div className={`leaf-${step.page}`}>{step.photos.map((p) => <figure key={p.id}><img src={p.src} alt="" draggable={false} /><figcaption>{caption(p)}</figcaption></figure>)}</div>;
};

/** « Portes bordeaux » : un livre relié de cuir, dont on tourne les pages au doigt. La feuille 0 est la couverture. */
export function Book({ steps, at, go, enlarge, names, date }: PieceProps) {
  const book = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; leaf: number; way: 1 | -1; moved: number }>(undefined);
  const turned = at + 1;
  const leaf = (i: number) => book.current!.querySelector<HTMLElement>(`[data-leaf="${i}"]`);
  const release = (i: number) => { const l = leaf(i); if (l) { l.style.transition = ''; l.style.removeProperty('--turn'); } };

  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    d.moved = e.clientX - d.x;
    if (d.leaf < 0) {
      if (Math.abs(d.moved) < 8) return;
      d.way = d.moved < 0 ? 1 : -1;
      d.leaf = d.way > 0 ? turned : turned - 1;
      if (d.leaf < 0 || d.leaf >= steps.length) { drag.current = undefined; return; }
      book.current!.setPointerCapture(e.pointerId);
    }
    const l = leaf(d.leaf);
    const part = Math.min(1, Math.max(0, (-d.moved * d.way) / book.current!.clientWidth));
    if (l) { l.style.transition = 'none'; l.style.setProperty('--turn', `${-(d.way > 0 ? part : 1 - part) * 176}deg`); }
  };
  const drop = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = undefined;
    if (!d) return;
    if (d.leaf < 0) {
      // Toucher la moitié gauche revient en arrière, une photo s'agrandit, le reste avance.
      const photo = steps[at]?.photos.at(0);
      const box = book.current!.getBoundingClientRect();
      if (at < 0 || !photo) go(at + 1);
      else if (e.clientX < box.left + box.width * 0.16) go(at - 1);
      else if (e.clientX > box.right - box.width * 0.16) go(at + 1);
      else enlarge(steps[at]!.photos[steps[at]!.photos.length > 1 && e.clientY > box.top + box.height / 2 ? 1 : 0]!);
      return;
    }
    release(d.leaf);
    if (-d.moved * d.way > book.current!.clientWidth * ENOUGH) go(at + d.way);
  };

  // La dernière page ne tourne pas : elle est posée sous toutes les autres.
  const leaves = [null, ...steps.slice(0, -1)].map((step, i) => ({ step, i })).filter(({ i }) => i === 0 || Math.abs(i - turned) <= NEAR);
  return (
    <div
      className={turned ? 'sv-book opened' : 'sv-book'} ref={book}
      onPointerDown={(e) => { drag.current = { x: e.clientX, leaf: -1, way: 1, moved: 0 }; }} onPointerMove={move} onPointerUp={drop}
      onPointerCancel={() => { if (drag.current) release(drag.current.leaf); drag.current = undefined; }}
    >
      <span className="block" />
      <div className="page under"><Page step={steps.at(-1)!} names={names} /></div>
      {leaves.map(({ step, i }) => (
        <div key={i} data-leaf={i} className={`leaf-3d${i < turned ? ' turned' : ''}${step ? '' : ' hard'}`} style={{ zIndex: i < turned ? i + 1 : 500 - i }} aria-hidden={i !== turned}>
          {step
            ? <div className="page"><Page step={step} names={names} /><small>{i}</small></div>
            : <div className="cover"><span className="tool" /><span className="caps">Notre album</span><span className="script">{names[0]}{names[1] && <><i>&amp;</i>{names[1]}</>}</span><span className="caps">{date}</span></div>}
          <div className="verso" />
        </div>
      ))}
      {!turned && <Finger />}
    </div>
  );
}
