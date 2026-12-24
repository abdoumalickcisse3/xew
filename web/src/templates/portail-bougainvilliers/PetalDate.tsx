'use client';

import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { Arrow, Finger } from '../shared/Guide';
import { loadPetals } from '../shared/petals';

type Petal = { image: HTMLImageElement; x: number; y: number; vx: number; vy: number; size: number; turn: number; spin: number; swept: boolean };
/** Dès que la moitié des pétales est balayée, le vent emporte les autres. */
const ENOUGH = 0.5;

/** La date sous un tapis de pétales que l'invité balaie du doigt. Un bouton la montre aussi. */
export function PetalDate({ date, children }: { date: string; children: ReactNode }) {
  const [done, setDone] = useState(false);
  const [strewn, setStrewn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const push = useRef<(x: number, y: number, dx: number, dy: number) => void>(undefined);
  const gust = useRef<() => void>(undefined);

  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext('2d')!;
    const ratio = Math.min(2, devicePixelRatio);
    const [w, h] = [c.clientWidth, c.clientHeight];
    [c.width, c.height] = [w * ratio, h * ratio];
    g.scale(ratio, ratio);
    const images = loadPetals('portail-bougainvilliers', 6);
    const size = h * 0.4;
    // Un semis en quinconce, un peu bousculé : aucun trou ne laisse lire la date.
    const step = size * 0.4;
    const petals: Petal[] = [];
    for (let y = -step / 2, row = 0; y < h + step; y += step, row++) {
      for (let x = (row % 2) * step * 0.5 - step / 2; x < w + step; x += step) {
        petals.push({ image: images[Math.floor(Math.random() * images.length)]!, x: x + (Math.random() - 0.5) * step * 0.7, y: y + (Math.random() - 0.5) * step * 0.7, vx: 0, vy: 0, size: size * (0.75 + Math.random() * 0.5), turn: Math.random() * 6.3, spin: 0, swept: false });
      }
    }
    petals.sort(() => Math.random() - 0.5);
    let frame = 0;
    let blown = false;
    const inside = (p: Petal) => p.x > -p.size && p.x < w + p.size && p.y > -p.size && p.y < h + p.size;
    const draw = () => {
      g.clearRect(0, 0, w, h);
      let moving = false;
      let left = 0;
      for (const p of petals) {
        if (!inside(p)) continue;
        left++;
        p.x += p.vx;
        p.y += p.vy;
        p.turn += p.spin;
        if (!blown) [p.vx, p.vy, p.spin] = [p.vx * 0.94, p.vy * 0.94, p.spin * 0.94];
        moving ||= Math.abs(p.vx) + Math.abs(p.vy) > 0.05;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.turn);
        g.shadowColor = '#4a0f2a66';
        g.shadowBlur = 5 * ratio;
        g.shadowOffsetY = 3 * ratio;
        g.drawImage(p.image, -p.size / 2, -p.size / 2, p.size, p.size);
        g.restore();
      }
      if (!blown && petals.filter((p) => p.swept).length > petals.length * ENOUGH) gust.current!();
      frame = moving && left ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => { frame ||= requestAnimationFrame(draw); };
    push.current = (x, y, dx, dy) => {
      const reach = h * 0.34;
      for (const p of petals) {
        const far = Math.hypot(p.x - x, p.y - y);
        if (far > reach) continue;
        const near = 1 - far / reach;
        p.swept ||= near > 0.3;
        p.vx += (dx * 0.4 + ((p.x - x) / (far + 6)) * 5) * near;
        p.vy += (dy * 0.4 + ((p.y - y) / (far + 6)) * 5) * near;
        p.spin += (Math.random() - 0.5) * 0.3 * near;
      }
      wake();
    };
    gust.current = () => {
      if (blown) return;
      blown = true;
      for (const p of petals) {
        const away = Math.atan2(p.y - h / 2, p.x - w / 2) + (Math.random() - 0.5);
        const speed = 5 + Math.random() * 9;
        [p.vx, p.vy, p.spin] = [Math.cos(away) * speed * 1.6, Math.sin(away) * speed, (Math.random() - 0.5) * 0.3];
      }
      wake();
      setDone(true);
      box.current!.dispatchEvent(new CustomEvent('revealed', { bubbles: true }));
    };
    let alive = true;
    void Promise.allSettled(images.map((i) => i.decode())).then(() => {
      if (!alive) return;
      draw();
      setStrewn(true);
    });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, []);

  const from = useRef<{ x: number; y: number }>(undefined);
  const sweep = (e: PointerEvent<HTMLCanvasElement>) => {
    const { left, top } = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - left, e.clientY - top];
    // À la souris, il suffit de passer dessus, bouton appuyé ou non.
    push.current?.(x, y, from.current ? x - from.current.x : 0, from.current ? y - from.current.y : 0);
    from.current = { x, y };
  };

  return (
    <div className={`petals${strewn ? ' strewn' : ''}${done ? ' done' : ''}`} ref={box}>
      <div className="stage">
        <time className="hidden-date" aria-hidden={!done}>{date}</time>
        <canvas ref={canvas} aria-hidden="true" onPointerDown={sweep} onPointerMove={sweep} onPointerUp={() => { from.current = undefined; }} onPointerLeave={() => { from.current = undefined; }} />
        {!done && <Finger gesture="swipe" />}
      </div>
      {!done && (
        <div className="reveal">
          <Arrow />
          <p>Balayez les pétales pour découvrir la date</p>
          <button type="button" className="line" onClick={() => gust.current!()}>Voir la date</button>
        </div>
      )}
      <div className="after" inert={!done}>{children}</div>
    </div>
  );
}
