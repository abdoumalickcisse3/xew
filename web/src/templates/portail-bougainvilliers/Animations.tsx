'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { loadPetals, petalWind } from '../shared/petals';

/** Donne vie à la page déjà écrite par le serveur : le portail, les pétales, les apparitions, la branche du programme. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.portail')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const blow = petalWind(one<HTMLCanvasElement>('.wind'), loadPetals('portail-bougainvilliers', 6));
    const gate = one<HTMLButtonElement>('.gate');
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const context = gsap.context(() => {}, page);

    const opened = () => {
      gate.style.display = 'none';
      root.style.overflow = '';
      one('nav').classList.add('ready');
      one<HTMLElement>('h1').focus({ preventScroll: true });
    };
    gate.addEventListener('click', () => {
      if (gate.classList.contains('go')) return;
      gate.classList.add('go');
      if (reduced) return opened();
      context.add(() => {
        gsap.timeline({ onComplete: opened })
          .to('.gate .hint', { opacity: 0, duration: 0.25 }, 0)
          // La carte se décroche et vient vers l'invité.
          .to('.gate .card', { y: '-=26', scale: 1.05, rotation: -2, duration: 0.45, ease: 'back.out(2)' }, 0)
          .to('.gate .card', { y: '+=60', scale: 1.7, rotation: 5, opacity: 0, duration: 0.75, ease: 'power2.in' }, 0.5)
          .add(() => blow(26, 0.5, 0.25, 0.7), 0.4)
          .to('.leaf.left', { rotationY: 82, duration: 2.1, ease: 'power2.inOut' }, 0.85)
          .to('.leaf.right', { rotationY: -82, duration: 2.1, ease: 'power2.inOut' }, 0.85)
          // On passe le portail : le mur grandit plus vite que le jardin, comme en marchant.
          .to('.gate .wall', { scale: 3.6, duration: 2.5, ease: 'power2.in' }, 1.35)
          .to('.gate .garden', { scale: 2.1, duration: 2.5, ease: 'power2.in' }, 1.35)
          .add(() => blow(38, 0.5, 0.4, 1.2), 2.5)
          .to('.sun', { opacity: 1, duration: 0.75, ease: 'power1.in' }, 3.05)
          .set('.gate .wall, .gate .garden', { opacity: 0 }, 3.82)
          .from('.hero .scene', { scale: 1.12, duration: 2.4, ease: 'power2.out' }, 3.6)
          .to('.sun', { opacity: 0, duration: 1.3, ease: 'power1.inOut' }, 3.85)
          .from('.hero .words > *', { opacity: 0, y: 18, duration: 0.9, stagger: 0.16, ease: 'power2.out' }, 3.95);
      });
    }, { signal });
    page.addEventListener('revealed', () => { if (!reduced) blow(30, 0.5, 0.45, 1); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.14 });
    page.querySelectorAll('.rv').forEach((e) => seen.observe(e));

    // La branche fleurit vers le bas à mesure que l'invité lit le programme.
    const branch = page.querySelector<HTMLElement>('.vine');
    const steps = [...page.querySelectorAll<HTMLElement>('.program li')];
    const follow = () => {
      if (!branch) return; // Le jour de la fête et après, il n'y a plus de programme.
      const { top, height } = branch.getBoundingClientRect();
      const grown = Math.min(height, Math.max(0, innerHeight * 0.68 - top));
      branch.style.setProperty('--grown', `${grown}px`);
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
