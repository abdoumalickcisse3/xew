'use client';

import { useEffect, useRef } from 'react';
import { dust } from '../shared/dust';

/** Au-delà, la vidéo ne viendra plus : l'invitation s'ouvre sans elle. */
const PATIENCE = 6000;

/** Donne vie à la page déjà écrite par le serveur : la scène filmée qui s'ouvre au toucher, puis les apparitions. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.bapteme')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const blow = dust(one<HTMLCanvasElement>('.wind'));
    const gift = one<HTMLButtonElement>('.gift');
    const video = one<HTMLVideoElement>('.scene video');
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    let timer = 0;

    const opened = () => {
      clearTimeout(timer);
      if (page.classList.contains('opened')) return;
      page.classList.add('opened');
      root.style.overflow = '';
      if (!reduced) blow(34, 0.5, 0.45);
      one<HTMLElement>('h1').focus({ preventScroll: true });
    };
    gift.addEventListener('click', () => {
      if (page.classList.contains('opening')) return;
      page.classList.add('opening');
      if (reduced) return opened();
      timer = window.setTimeout(opened, PATIENCE);
      // L'image de la scène ouverte est dessous : sans vidéo, l'invité la voit quand même.
      video.play().catch(opened);
    }, { signal });
    video.addEventListener('ended', opened, { signal });
    page.addEventListener('revealed', () => { if (!reduced) blow(22, 0.5, 0.4); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.14 });
    page.querySelectorAll('.rv').forEach((e) => seen.observe(e));

    // Les raccourcis s'effacent sur l'accueil et quand l'invité est en train de répondre.
    const away = new Set<Element>();
    const quiet = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? away.add(e.target) : away.delete(e.target)));
      one('nav').classList.toggle('hide', away.size > 0);
    }, { threshold: 0.25 });
    page.querySelectorAll('.hero, #reponse, #merci').forEach((e) => quiet.observe(e));

    return () => {
      abort.abort();
      clearTimeout(timer);
      blow(0);
      seen.disconnect();
      quiet.disconnect();
      root.style.overflow = '';
      page.classList.remove('opening', 'opened');
    };
  }, []);

  return <span ref={anchor} hidden />;
}
