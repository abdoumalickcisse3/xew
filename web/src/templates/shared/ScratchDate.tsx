'use client';

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Arrow, Finger } from './Guide';

/** Assez gratté : le reste de la dorure tombe tout seul. */
const ENOUGH = 0.45;

/** Le dessin gravé dans la dorure : l'étoile des portes, ou les losanges du bazin. */
type Motif = 'star' | 'diamond';

/** La date sous trois pastilles dorées à gratter. Un bouton la montre aussi sans gratter. */
export function ScratchDate({ day, month, year, motif = 'star', children }: { day: string; month: string; year: string; motif?: Motif; children: ReactNode }) {
  const [cleared, setCleared] = useState<readonly boolean[]>([false, false, false]);
  const done = cleared.every(Boolean);
  const box = useRef<HTMLDivElement>(null);
  const clear = useCallback((i: number) => setCleared((c) => c.map((v, j) => v || i === j)), []);

  useEffect(() => {
    if (done) box.current?.dispatchEvent(new CustomEvent('revealed', { bubbles: true }));
  }, [done]);

  return (
    <div className={done ? 'scratch done' : 'scratch'} ref={box}>
      <div className="tiles">
        {[['Jour', day], ['Mois', month], ['Année', year]].map(([label, value], i) => (
          <div className={cleared[i] ? 'tile clear' : 'tile'} key={label}>
            <b className={value!.length > 4 ? 'long' : undefined}>{value}</b>
            <small>{label}</small>
            <Foil motif={motif} onEnough={() => clear(i)} />
          </div>
        ))}
        {!cleared.some(Boolean) && <Finger gesture="swipe" />}
      </div>
      {!done && (
        <div className="reveal">
          <Arrow />
          <p>Grattez les pastilles pour découvrir la date</p>
          <button type="button" className="line" onClick={() => setCleared([true, true, true])}>Voir la date</button>
        </div>
      )}
      <div className="after" inert={!done}>{children}</div>
    </div>
  );
}

function Foil({ motif, onEnough }: { motif: Motif; onEnough: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const enough = useRef(onEnough);
  enough.current = onEnough;

  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    const abort = new AbortController();
    const { signal } = abort;
    const scale = Math.min(devicePixelRatio, 2);
    const size = Math.round(c.clientWidth * scale);
    const tall = Math.round(c.clientHeight * scale);
    c.width = size;
    c.height = tall;

    const foil = g.createLinearGradient(0, 0, size, tall);
    [['0', '#a87729'], ['.3', '#f3d590'], ['.5', '#c8963f'], ['.75', '#f7e0a4'], ['1', '#9b6b22']].forEach(([at, color]) => foil.addColorStop(Number(at), color!));
    g.fillStyle = foil;
    g.fillRect(0, 0, size, tall);
    g.strokeStyle = '#8a5f1d99';
    g.lineWidth = 1.5 * scale;
    const engrave = (turn: number, r: number, stretch = 1) => {
      g.save();
      g.translate(size / 2, tall / 2);
      g.scale(1, stretch);
      g.rotate(turn);
      g.strokeRect(-r, -r, 2 * r, 2 * r);
      g.restore();
    };
    if (motif === 'star') [0, Math.PI / 4].forEach((turn) => engrave(turn, size * 0.24));
    else [0.08, 0.16, 0.24].forEach((r) => engrave(Math.PI / 4, size * r, 1.25));
    c.dataset.ready = '';

    g.globalCompositeOperation = 'destination-out';
    g.lineCap = 'round';
    g.lineWidth = size * 0.26;
    let from: [number, number] | undefined;
    let strokes = 0;
    const point = (e: PointerEvent): [number, number] => {
      const r = c.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * size, ((e.clientY - r.top) / r.height) * tall];
    };
    const scratch = (e: PointerEvent) => {
      const to = point(e);
      g.beginPath();
      g.moveTo(...(from ?? to));
      g.lineTo(to[0] + 0.01, to[1]);
      g.stroke();
      from = to;
      if (++strokes % 6 === 0) measure();
    };
    const measure = () => {
      const { data } = g.getImageData(0, 0, size, tall);
      let gone = 0;
      let seen = 0;
      for (let i = 3; i < data.length; i += 4 * 37) {
        seen++;
        if (data[i]! < 40) gone++;
      }
      if (gone / seen > ENOUGH) enough.current();
    };
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); from = undefined; scratch(e); }, { signal });
    c.addEventListener('pointermove', (e) => { if (from || e.buttons) scratch(e); }, { signal });
    const stop = () => { if (from) measure(); from = undefined; };
    c.addEventListener('pointerup', stop, { signal });
    c.addEventListener('pointercancel', stop, { signal });
    c.addEventListener('pointerleave', stop, { signal });
    return () => abort.abort();
  }, [motif]);

  return <canvas ref={canvas} aria-hidden="true" />;
}
