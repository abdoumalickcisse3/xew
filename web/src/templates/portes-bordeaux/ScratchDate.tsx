'use client';

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

/** Assez gratté : le reste de la dorure tombe tout seul. */
const ENOUGH = 0.45;

/** La date sous trois pastilles dorées à gratter. Un bouton la montre aussi sans gratter. */
export function ScratchDate({ day, month, year, children }: { day: string; month: string; year: string; children: ReactNode }) {
  const [cleared, setCleared] = useState<readonly boolean[]>([false, false, false]);
  const done = cleared.every(Boolean);
  const box = useRef<HTMLDivElement>(null);
  const clear = useCallback((i: number) => setCleared((c) => c.map((v, j) => v || i === j)), []);

  useEffect(() => {
    if (done) box.current?.dispatchEvent(new CustomEvent('petals', { bubbles: true }));
  }, [done]);

  return (
    <div className={done ? 'scratch done' : 'scratch'} ref={box}>
      <div className="tiles">
        {[['Jour', day], ['Mois', month], ['Année', year]].map(([label, value], i) => (
          <div className={cleared[i] ? 'tile clear' : 'tile'} key={label}>
            <b className={value!.length > 4 ? 'long' : undefined}>{value}</b>
            <small>{label}</small>
            <Foil onEnough={() => clear(i)} />
          </div>
        ))}
      </div>
      {!done && (
        <div className="reveal">
          <p>Grattez les pastilles pour découvrir la date</p>
          <button type="button" className="line" onClick={() => setCleared([true, true, true])}>Voir la date</button>
        </div>
      )}
      <div className="after" inert={!done}>{children}</div>
    </div>
  );
}

function Foil({ onEnough }: { onEnough: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const enough = useRef(onEnough);
  enough.current = onEnough;

  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    const abort = new AbortController();
    const { signal } = abort;
    const scale = Math.min(devicePixelRatio, 2);
    const size = c.clientWidth * scale;
    c.width = size;
    c.height = size;

    const foil = g.createLinearGradient(0, 0, size, size);
    [['0', '#a87729'], ['.3', '#f3d590'], ['.5', '#c8963f'], ['.75', '#f7e0a4'], ['1', '#9b6b22']].forEach(([at, color]) => foil.addColorStop(Number(at), color!));
    g.fillStyle = foil;
    g.fillRect(0, 0, size, size);
    // Une étoile à huit branches, comme sur les portes.
    g.strokeStyle = '#8a5f1d99';
    g.lineWidth = 1.5 * scale;
    for (const turn of [0, Math.PI / 4]) {
      g.save();
      g.translate(size / 2, size / 2);
      g.rotate(turn);
      const r = size * 0.24;
      g.strokeRect(-r, -r, 2 * r, 2 * r);
      g.restore();
    }
    c.dataset.ready = '';

    g.globalCompositeOperation = 'destination-out';
    g.lineCap = 'round';
    g.lineWidth = size * 0.26;
    let from: [number, number] | undefined;
    let strokes = 0;
    const point = (e: PointerEvent): [number, number] => {
      const r = c.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * size, ((e.clientY - r.top) / r.height) * size];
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
      const { data } = g.getImageData(0, 0, size, size);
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
  }, []);

  return <canvas ref={canvas} aria-hidden="true" />;
}
