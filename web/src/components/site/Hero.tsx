'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import { calm, isNarrow } from './motion';

/** Avril 2027, du jeudi au dimanche. */
const DAYS = [1, 2, 3, 4, 8, 9, 10, 11, 15, 16, 17, 18, 22, 23, 24, 25, 29, 30];
const PHOTOS: Record<number, string> = { 2: 'porte', 3: 'eglise', 4: 'thieb', 8: 'henne', 9: 'makeup', 11: 'hommes', 15: 'danse', 16: 'layette', 17: 'gateau', 18: 'attaya', 22: 'bapteme', 23: 'bazin', 24: 'anniv', 30: 'diplome' };
const FRAMES = 61;
const WIDTH = 1280;
const HEIGHT = 720;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** L'ouverture : une case du calendrier s'agrandit en film, image par image, avec le défilement. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const find = <T extends Element = HTMLElement>(s: string) => root.current!.querySelector<T>(s)!;
    const pin = find('.pin'), wall = find('.wall'), grid = find('.grid'), film = find('.film'), shade = find('.shade'), number = find('.num'), lead = find('.lead'), caption = find('.cap');
    const cross = find<SVGSVGElement>('.bigx'), tile = find('[data-d="10"]'), reel = find<HTMLCanvasElement>('canvas');
    const pen = reel.getContext('2d')!;
    let alive = true;

    // Les images arrivent de plus en plus serrées : le film se regarde avant d'être complet.
    const frames: HTMLImageElement[] = [];
    let shown = -1;
    let wanted = 0;
    const paint = (i: number) => {
      wanted = i;
      let k = i;
      while (k >= 0 && !frames[k]) k--;
      if (k < 0 || k === shown) return;
      shown = k;
      pen.drawImage(frames[k]!, 0, 0, WIDTH, HEIGHT);
    };
    const load = (i: number) => new Promise<void>((done) => {
      const image = new Image();
      image.onload = () => {
        frames[i] = image;
        if (alive && (i === wanted || shown < 0)) paint(wanted);
        done();
      };
      image.onerror = () => done();
      image.src = `/site/film/${String(i).padStart(2, '0')}.webp`;
    });
    void (async () => {
      await load(0);
      for (let step = 8; step >= 1 && alive; step /= 2) {
        await Promise.all(Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i % step === 0 && !frames[i]).map(load));
      }
    })();

    const state = { p: 0 };
    let g: Record<'W' | 'H' | 'x' | 'y' | 'w' | 'h' | 'full' | 'fx' | 'fy' | 'small' | 'tx' | 'ty' | 'cx' | 'cy' | 'wx' | 'wy' | 'r', number>;
    const draw = () => {
      const z = ease(between(state.p / 0.5));
      const i = 1 - z;
      film.style.clipPath = `inset(${g.y * i}px ${(g.W - g.x - g.w) * i}px ${(g.H - g.y - g.h) * i}px ${g.x * i}px round ${g.r * i}px)`;
      reel.style.transform = `translate(${mix(g.tx, g.fx, z)}px,${mix(g.ty, g.fy, z)}px) scale(${mix(g.small, g.full, z)})`;
      const s = 1 + z * 2.4;
      wall.style.transform = `translate(${(g.cx - g.wx) * (1 - s)}px,${(g.cy - g.wy) * (1 - s)}px) scale(${s})`;
      wall.style.opacity = `${1 - z * 0.9}`;
      number.style.transform = `translate(${g.x}px,${g.y}px)`;
      number.style.opacity = `${1 - between(state.p / 0.12)}`;
      cross.style.transform = `translate(${g.cx - 50}px,${mix(g.cy + g.h * 0.2, g.cy, z) - 50}px) scale(${(Math.min(g.w, g.h) * 0.5 / 100) * (1 + z * 3)})`;
      cross.style.opacity = `${1 - between(state.p / 0.26)}`;
      const gone = between(state.p / 0.2);
      lead.style.opacity = `${1 - gone}`;
      lead.style.visibility = gone === 1 ? 'hidden' : 'visible';
      lead.style.marginTop = `${-60 * gone}px`;
      const said = between((state.p - 0.5) / 0.12);
      caption.style.opacity = `${said}`;
      caption.style.visibility = said ? 'visible' : 'hidden';
      caption.style.transform = `translateY(${40 * (1 - said)}px)`;
      shade.style.opacity = `${z}`;
      paint(Math.round(between((state.p - 0.08) / 0.92) * (FRAMES - 1)));
    };
    const measure = () => {
      if (!alive) return;
      const W = pin.offsetWidth, H = pin.offsetHeight, w = tile.offsetWidth, h = tile.offsetHeight;
      // offsetLeft et offsetTop ignorent l'animation d'arrivée des cases.
      const x = wall.offsetLeft + grid.offsetLeft + tile.offsetLeft, y = wall.offsetTop + grid.offsetTop + tile.offsetTop;
      // Plein écran, en gardant la mariée visible.
      const full = Math.max(W / WIDTH, H / HEIGHT);
      const fx = Math.min(0, Math.max(W - WIDTH * full, W * (W < 760 ? 0.5 : 0.62) - WIDTH * full * 0.655)), fy = (H - HEIGHT * full) * 0.4;
      // Dans la case : son visage et son buste.
      const small = Math.max(w / (WIDTH * 0.27), h / (HEIGHT * 0.66));
      g = { W, H, x, y, w, h, full, fx, fy, small, tx: x + w / 2 - WIDTH * 0.655 * small, ty: y + h / 2 - HEIGHT * 0.37 * small, cx: x + w / 2, cy: y + h / 2, wx: wall.offsetLeft, wy: wall.offsetTop, r: parseFloat(getComputedStyle(tile).borderRadius) };
      draw();
    };
    reel.style.width = `${WIDTH}px`;
    reel.style.height = `${HEIGHT}px`;
    measure();
    void document.fonts.ready.then(measure);
    let last = innerWidth;
    const resized = () => {
      if (innerWidth === last && isNarrow()) return;
      last = innerWidth;
      measure();
    };
    addEventListener('resize', resized);

    if (!calm()) {
      gsap.to(state, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${innerHeight * 2.4}`, pin: true, scrub: 0.6 } });
      gsap.from('.day', { yPercent: 60, scale: 0.82, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.045 });
      gsap.from(film, { opacity: 0, duration: 0.6, delay: 0.35 });
      gsap.fromTo('.bigx path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.34, stagger: 0.26, delay: 1.15, ease: 'power2.in' });
    }
    return () => {
      alive = false;
      removeEventListener('resize', resized);
    };
  }, { scope: root });

  return (
    <section className="hero" id="top" ref={root}>
      <div className="pin">
        <div className="wall" aria-hidden="true">
          <div className="wall-days"><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span></div>
          <div className="grid">
            {DAYS.map((d) => <div key={d} className={`day${PHOTOS[d] ? ' ph' : ''}`} data-d={d} style={PHOTOS[d] ? { backgroundImage: `url(/site/t-${PHOTOS[d]}.webp)` } : undefined}><span>{d}</span></div>)}
          </div>
        </div>
        <div className="film" aria-hidden="true"><canvas width={WIDTH} height={HEIGHT} /><b className="num">10</b><div className="shade" /></div>
        <svg className="bigx" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M14 14L86 86" /><path pathLength="1" d="M86 14L14 86" /></svg>
        <div className="lead">
          <h1>Raconte ta fête. Xew crée ton invitation.</h1>
          <p>Mariage, baptême, anniversaire : réponds à quelques questions ou laisse un message vocal en wolof. Tu reçois le site, l’affiche et la vidéo.</p>
          <div className="row"><a className="btn" href="#date">Choisir ma date</a><a className="btn ghost" href="#voix"><svg><use href="#i-play" /></svg>Voir la démo</a></div>
        </div>
        <div className="cap">
          <p className="cap-date">Samedi 10 avril</p>
          <p className="cap-line">Ce jour-là, tout le monde est au courant. Et tout le monde est là.</p>
        </div>
      </div>
    </section>
  );
}
