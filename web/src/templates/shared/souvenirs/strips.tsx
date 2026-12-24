'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';
import type { AlbumPhoto } from '@/lib/api';
import { Finger } from '../Guide';
import type { PieceProps } from './Album';
import { caption, CHAPTERS } from './steps';

const SHARED = '/templates/albums';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Une rangée qu'on fait glisser. Chaque photo connaît sa distance au milieu (`--d`, de -1 à 1) :
 * le style s'en sert pour la plier, la balancer ou l'éclairer.
 */
function Strip({ steps, at, go, children }: Pick<PieceProps, 'steps' | 'at' | 'go'> & { children: (p: AlbumPhoto, i: number) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const settled = useRef(Math.max(0, at));
  const moving = useRef<number>(undefined);
  const latest = useRef(go);
  useEffect(() => { latest.current = go; });

  useEffect(() => {
    const strip = box.current!;
    const items = [...strip.children] as HTMLElement[];
    let frame = 0;
    const measure = () => {
      frame = 0;
      const middle = strip.scrollLeft + strip.clientWidth / 2;
      let nearest = 0, best = Infinity;
      items.forEach((item, i) => {
        const away = (item.offsetLeft - strip.offsetLeft + item.offsetWidth / 2 - middle) / item.offsetWidth;
        if (Math.abs(away) < best) { best = Math.abs(away); nearest = i; }
        if (Math.abs(away) < 3) item.style.setProperty('--d', Math.max(-1, Math.min(1, away)).toFixed(3));
      });
      if (moving.current !== undefined) {
        if (moving.current !== nearest) return;
        moving.current = undefined;
      }
      if (nearest !== settled.current) { settled.current = nearest; latest.current(nearest); }
    };
    const plan = () => { frame ||= requestAnimationFrame(measure); };
    // Un doigt posé reprend la main sur un défilement en cours.
    const grab = () => { moving.current = undefined; };
    measure();
    strip.addEventListener('scroll', plan, { passive: true });
    strip.addEventListener('pointerdown', grab, { passive: true });
    const size = new ResizeObserver(plan);
    size.observe(strip);
    return () => { cancelAnimationFrame(frame); size.disconnect(); strip.removeEventListener('scroll', plan); strip.removeEventListener('pointerdown', grab); };
  }, [steps.length]);

  useEffect(() => {
    if (at < 0 || at === settled.current) return;
    const strip = box.current!, item = strip.children[at] as HTMLElement;
    settled.current = moving.current = at;
    strip.scrollTo({ left: item.offsetLeft - strip.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' });
  }, [at]);

  return <div className="sv-strip" ref={box}>{steps.map((s, i) => children(s.photos[0]!, i))}</div>;
}

const Photo = ({ p, i, enlarge }: { p: AlbumPhoto; i: number; enlarge: PieceProps['enlarge'] }) => (
  <button type="button" className="sv-photo" aria-label={`Agrandir la photo ${i + 1}`} onClick={() => enlarge(p)}><img src={p.src} alt={caption(p)} loading="lazy" draggable={false} /></button>
);
const chapterName = (p: AlbumPhoto) => CHAPTERS.find((c) => c.id === p.moment)!.name;

/** « Ivoire et or » : un mur de salon, des cadres dorés pendus à leur fil, une plaque de laiton sous chacun. */
export const Frames = ({ enlarge, ...strip }: PieceProps) => (
  <div className="sv-wall">
    <Strip {...strip}>{(p, i) => (
      <figure key={p.id}>
        <span className="cord" aria-hidden="true" />
        <div className="gilt"><Photo p={p} i={i} enlarge={enlarge} /><img className="frame" src={`${SHARED}/cadre-dore.webp`} alt="" loading="lazy" /></div>
        <figcaption>{caption(p)}</figcaption>
      </figure>
    )}</Strip>
    {strip.at === 0 && strip.steps.length > 1 && <Finger gesture="swipe" />}
  </div>
);

/** « Le portail aux bougainvilliers » : les photos sèchent au soleil, pincées sur une corde. */
export const Line = ({ enlarge, ...strip }: PieceProps) => (
  <div className="sv-garden">
    <img className="branch" src="/templates/portail-bougainvilliers/guirlande.webp" alt="" />
    <Strip {...strip}>{(p, i) => (
      <figure key={p.id} style={{ '--lean': `${[-2.4, 1.8, -1.2, 2.6][i % 4]}deg`, '--late': `${-(i % 5) * 0.7}s` } as CSSProperties}>
        <svg className="rope" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3Q50 23 100 3" vectorEffect="non-scaling-stroke" /></svg>
        <div className="print"><img className="pin" src={`${SHARED}/pince.webp`} alt="" /><Photo p={p} i={i} enlarge={enlarge} /><figcaption className="script">{caption(p)}</figcaption></div>
      </figure>
    )}</Strip>
    {strip.at === 0 && strip.steps.length > 1 && <Finger gesture="swipe" />}
  </div>
);

/** « Le nœud d'émeraude » : un album plié en accordéon, tenu par un nœud de satin. */
export const Folding = ({ enlarge, ...strip }: PieceProps) => {
  const closed = strip.at < 0;
  return (
    <div className={closed ? 'sv-folding' : 'sv-folding open'}>
      <div className="leaves" inert={closed}>
        <Strip {...strip}>{(p, i) => (
          <figure key={p.id} className={i % 2 ? 'odd' : 'even'}><div className="leaf"><Photo p={p} i={i} enlarge={enlarge} /><figcaption>{caption(p)}</figcaption><span className="fold" aria-hidden="true" /></div></figure>
        )}</Strip>
      </div>
      <button type="button" className="tied" aria-label="Ouvrir l’album" disabled={!closed} onClick={() => strip.go(0)}>
        <span className="board"><span className="caps">Notre album</span><span className="script">{strip.names.join(' & ')}</span></span>
        <img className="band" src="/templates/noeud-emeraude/bande.webp" alt="" />
        <img className="knot" src="/templates/noeud-emeraude/noeud.webp" alt="" />
        {closed && <Finger />}
      </button>
    </div>
  );
};

/** « Le manuscrit enluminé » : un long parchemin entre deux rouleaux de lapis, qu'on déroule de côté. */
export const Scroll = ({ enlarge, ...strip }: PieceProps) => (
  <div className="sv-scroll">
    <div className="parchment">
      <Strip {...strip}>{(p, i) => (
        <figure key={p.id}>
          <span className="initial" aria-hidden="true">{chapterName(p)[0]}</span>
          <div className="page"><Photo p={p} i={i} enlarge={enlarge} /><img className="arch" src="/templates/manuscrit-enlumine/cadre.webp" alt="" loading="lazy" /></div>
          <figcaption>{caption(p)}</figcaption>
        </figure>
      )}</Strip>
    </div>
    <img className="roller left" src={`${SHARED}/rouleau.webp`} alt="" /><img className="roller right" src={`${SHARED}/rouleau.webp`} alt="" />
    {strip.at === 0 && strip.steps.length > 1 && <Finger gesture="swipe" />}
  </div>
);
