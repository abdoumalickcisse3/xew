'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { loadPetals, petalWind } from '../shared/petals';

/** Donne vie à la page déjà écrite par le serveur : les portes, les fleurs de jasmin, les apparitions, le chemin du programme, le soleil qui tourne. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.moucharabieh')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const blow = petalWind(one<HTMLCanvasElement>('.wind'), loadPetals('moucharabieh', 6));
    const gift = one<HTMLButtonElement>('.gift');
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const context = gsap.context(() => {}, page);

    const opened = () => {
      gift.style.display = 'none';
      root.style.overflow = '';
      one('nav').classList.add('ready');
      one<HTMLElement>('h1').focus({ preventScroll: true });
    };
    gift.addEventListener('click', () => {
      if (gift.classList.contains('go')) return;
      gift.classList.add('go');
      if (reduced) return opened();
      context.add(() => {
        gsap.timeline({ onComplete: opened })
          .to('.gift .hint,.gift .spot', { opacity: 0, duration: 0.25 }, 0)
          // Les portes résistent un peu, puis cèdent vers la cour.
          .to('.leaf img', { rotationY: 5, duration: 0.45, ease: 'power2.out' }, 0.1)
          .to('.leaf img', { rotationY: 84, duration: 2.3, ease: 'power2.inOut', stagger: 0.07 }, 0.6)
          .add(() => blow(22, 0.5, 0.5, 0.8), 1.1)
          .to('.gift .label', { opacity: 0, duration: 0.6, ease: 'power1.in' }, 1.7)
          // On passe le seuil : le mur vient vers nous bien plus vite que la cour.
          .to('.gift .wall', { scale: 4.2, duration: 2.7, ease: 'power2.in' }, 1.7)
          .to('.gift .far', { scale: 1.5, duration: 3.3, ease: 'power1.in' }, 1.7)
          .add(() => blow(30, 0.5, 0.35, 1.1), 3.2)
          .to('.gift .wall', { opacity: 0, duration: 0.5 }, 3.95)
          .to(gift, { opacity: 0, duration: 1, ease: 'power1.inOut' }, 4.6)
          .from('.hero .scene', { scale: 1.3, opacity: 0, duration: 1.6, ease: 'power2.out' }, 4.6)
          .from('.hero .words > *', { opacity: 0, y: 18, duration: 0.9, stagger: 0.16, ease: 'power2.out' }, 5.05);
      });
    }, { signal });
    page.addEventListener('revealed', () => { if (!reduced) blow(20, 0.5, 0.45, 0.8); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.14 });
    page.querySelectorAll('.rv').forEach((e) => seen.observe(e));

    // Le chemin avance et les étoiles se posent à mesure que l'invité lit le programme ; le soleil tourne avec lui.
    const path = page.querySelector<HTMLElement>('.path');
    const suns = [...page.querySelectorAll<HTMLElement>('.sun')];
    const steps = [...page.querySelectorAll<HTMLElement>('.program li')];
    const follow = () => {
      if (!reduced) suns.forEach((s) => {
        const { top: at } = s.parentElement!.getBoundingClientRect();
        if (Math.abs(at) < 2 * innerHeight) s.style.setProperty('--turn', `${Math.max(-1, Math.min(1, at / innerHeight))}`);
      });
      if (!path) return; // Le jour de la fête et après, il n'y a plus de programme.
      const { top, height } = path.getBoundingClientRect();
      const grown = Math.min(height, Math.max(0, innerHeight * 0.68 - top));
      path.style.setProperty('--grown', `${grown}px`);
      steps.forEach((s) => s.classList.toggle('now', s.offsetTop + 60 <= grown));
    };
    addEventListener('scroll', follow, { passive: true, signal });
    follow();

    // Les raccourcis s'effacent sur l'accueil et quand l'invité est en train de répondre.
    const away = new Set<Element>();
    const quiet = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? away.add(e.target) : away.delete(e.target)));
      one('nav').classList.toggle('hide', away.size > 0);
    }, { threshold: 0.25 });
    page.querySelectorAll('.hero, #reponse, #merci').forEach((e) => quiet.observe(e));

    return () => {
      abort.abort();
      context.revert();
      blow(0);
      seen.disconnect();
      quiet.disconnect();
      root.style.overflow = '';
    };
  }, []);

  return <span ref={anchor} hidden />;
}
