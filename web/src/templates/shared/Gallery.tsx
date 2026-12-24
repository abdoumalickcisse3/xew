'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Les photos défilent seules tant que personne n'y touche. Toucher une photo l'ouvre en grand. */
export function Gallery({ photos, title }: { photos: string[]; title: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = useRef(0);
  const [shown, setShown] = useState(0);
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState<number>();

  const go = useCallback((to: number) => {
    const box = strip.current!;
    const figure = box.children[(to + photos.length) % photos.length] as HTMLElement;
    // Seule la bande bouge : « scrollIntoView » ferait aussi remonter la page.
    box.scrollTo({ left: figure.offsetLeft - box.offsetLeft - (box.clientWidth - figure.clientWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [photos.length]);

  useEffect(() => {
    const box = strip.current!;
    const figures = [...box.children] as HTMLElement[];
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      current.current = figures.indexOf(e.target as HTMLElement);
      setShown(current.current);
    }), { root: box, threshold: 0.6 });
    figures.forEach((f) => seen.observe(f));
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (touched || photos.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const visible = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e?.isIntersecting) timer = window.setInterval(() => go(current.current + 1), 3200);
    }, { threshold: 0.4 });
    visible.observe(strip.current!);
    return () => { clearInterval(timer); visible.disconnect(); };
  }, [touched, photos.length, go]);

  const move = (step: number) => { setTouched(true); go(current.current + step); };
  const enlarge = (i: number) => { setTouched(true); setOpen(i); dialog.current?.showModal(); };

  return (
    <>
      <div
        className="gal" ref={strip} tabIndex={0} role="region" aria-label="Photos"
        onPointerDown={() => setTouched(true)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        {photos.map((p, i) => (
          <figure key={p} className={i === shown ? 'cur' : undefined}>
            <button type="button" aria-label={`Agrandir la photo ${i + 1}`} onClick={() => enlarge(i)}><img src={p} alt={`${title}, photo ${i + 1}`} loading="lazy" /></button>
          </figure>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="galnav">
          <button type="button" aria-label="Photo précédente" onClick={() => move(-1)}>‹</button>
          <span className="caps">{shown + 1} / {photos.length}</span>
          <button type="button" aria-label="Photo suivante" onClick={() => move(1)}>›</button>
        </div>
      )}
      <dialog className="lb" ref={dialog} aria-label="Photo en grand" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <button type="button" aria-label="Fermer" onClick={() => dialog.current?.close()}>×</button>
        {open !== undefined && <img src={photos[open]} alt={`${title}, photo ${open + 1}`} />}
      </dialog>
    </>
  );
}
