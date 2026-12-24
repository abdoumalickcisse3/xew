'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { loadPetals, petalWind } from '../shared/petals';

/** Donne vie à la page déjà écrite par le serveur : le livre, le jasmin et la poudre d'or, les apparitions, la marge du programme, le livre qui se referme. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.manuscrit')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const blow = petalWind(one<HTMLCanvasElement>('.wind'), loadPetals('manuscrit-enlumine', 6));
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
          // La couverture se soulève un peu, puis tourne sur son dos.
          .to('.gift .cover', { rotationY: -14, duration: 0.55, ease: 'power2.out' }, 0.1)
          .to('.gift .cover', { rotationY: -172, duration: 2.2, ease: 'power2.inOut' }, 0.65)
          .to('.gift .shade', { opacity: 0, duration: 1.6, ease: 'power1.in' }, 0.7)
          .add(() => blow(30, 0.5, 0.45, 0.9), 1.5)
          // On se penche sur la page jusqu'à y entrer.
          .to('.gift .table', { scale: 3.4, duration: 2.6, ease: 'power2.in' }, 2.1)
          .add(() => blow(26, 0.5, 0.4, 1.1), 3.6)
          .to(gift, { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, 3.9)
          .from('.hero .scene', { scale: 1.2, opacity: 0, duration: 1.5, ease: 'power2.out' }, 4)
          .from('.hero .words > *', { opacity: 0, y: 18, duration: 0.9, stagger: 0.16, ease: 'power2.out' }, 4.5);
      });
    }, { signal });
    page.addEventListener('revealed', () => { if (!reduced) blow(20, 0.5, 0.45, 0.8); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.14 });
    page.querySelectorAll('.rv').forEach((e) => seen.observe(e));

    // La marge se dore et les rosaces prennent leurs couleurs à mesure que l'invité lit ; tout en bas, le livre se referme.
    const path = page.querySelector<HTMLElement>('.path');
    const closing = page.querySelector<HTMLElement>('.closing');
    const steps = [...page.querySelectorAll<HTMLElement>('.program li')];
    const follow = () => {
      closing?.classList.toggle('on', reduced || closing.getBoundingClientRect().top < innerHeight * 0.45);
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
