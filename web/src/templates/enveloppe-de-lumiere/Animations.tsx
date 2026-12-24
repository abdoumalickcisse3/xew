'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { dust } from '../shared/dust';

/** Donne vie à la page déjà écrite par le serveur : l'enveloppe, la lumière, les apparitions, le fil du programme. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.enveloppe')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const spark = dust(one<HTMLCanvasElement>('.dust'));
    const letter = one<HTMLButtonElement>('.letter');
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const context = gsap.context(() => {}, page);

    const opened = () => {
      letter.style.display = 'none';
      root.style.overflow = '';
      one('nav').classList.add('ready');
      one<HTMLElement>('h1').focus({ preventScroll: true });
    };
    letter.addEventListener('click', () => {
      if (letter.classList.contains('go')) return;
      letter.classList.add('go');
      if (reduced) return opened();
      context.add(() => {
        gsap.timeline({ onComplete: opened })
          .to('.letter .hint', { opacity: 0, duration: 0.25 }, 0)
          .to('.letter .seal', { scale: 0.93, duration: 0.12 }, 0).to('.letter .seal', { scale: 1, duration: 0.5, ease: 'back.out(3)' }, 0.12)
          // La dorure court dans les motifs, à partir du sceau.
          .fromTo('.gilt', { clipPath: 'circle(0% at 50% 48.7%)', opacity: 1 }, { clipPath: 'circle(85% at 50% 48.7%)', duration: 1.3, ease: 'power1.inOut' }, 0.1)
          .add(() => spark(26, 0.5, 0.49), 0.75)
          .to('.halo', { opacity: 1, scale: 1, duration: 1.5, ease: 'power2.in' }, 0.85)
          .to('.flap', { rotationX: 112, duration: 1.9, ease: 'power2.inOut' }, 1)
          .to('.flap-shade', { opacity: 0, duration: 0.7 }, 1)
          .add(() => spark(60, 0.5, 0.4), 1.7)
          .to('.pocket', { yPercent: 106, duration: 1.5, ease: 'power2.in' }, 2.15)
          .to('.flood', { opacity: 1, duration: 0.8, ease: 'power1.in' }, 2.3)
          .set('.halo', { opacity: 0 }, 3.15)
          .from('.hero .scene', { scale: 1.1, duration: 2.4, ease: 'power2.out' }, 3)
          .from('.hero .scene .flowers', { yPercent: 9, duration: 2, ease: 'power2.out' }, 3)
          .to('.flood', { opacity: 0, duration: 1.3, ease: 'power1.inOut' }, 3.15)
          .from('.hero .words > *', { opacity: 0, y: 18, duration: 0.9, stagger: 0.16, ease: 'power2.out' }, 3.3)
          .add(() => spark(24, 0.5, 0.35), 3.4);
      });
    }, { signal });
    page.addEventListener('revealed', () => { if (!reduced) spark(70, 0.5, 0.5); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.14 });
    page.querySelectorAll('.rv').forEach((e) => seen.observe(e));

    // La lumière descend le long du fil à mesure que l'invité lit le programme.
    const thread = page.querySelector<HTMLElement>('.thread');
    const steps = [...page.querySelectorAll<HTMLElement>('.program li')];
    const follow = () => {
      if (!thread) return; // Le jour de la fête et après, il n'y a plus de programme.
      const { top, height } = thread.getBoundingClientRect();
      const reached = Math.min(height, Math.max(0, innerHeight * 0.62 - top));
      thread.style.setProperty('--lit', String(reached / height));
      steps.forEach((s) => s.classList.toggle('now', s.offsetTop + 33 <= reached));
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
      spark(0);
      seen.disconnect();
      quiet.disconnect();
      root.style.overflow = '';
    };
  }, []);

  return <span ref={anchor} hidden />;
}
