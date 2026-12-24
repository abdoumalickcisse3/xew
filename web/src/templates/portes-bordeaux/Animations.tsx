'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { petals } from './petals';

/** Donne vie à la page déjà écrite par le serveur : les portes, les pétales, les apparitions. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.portes')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const rain = petals(one<HTMLCanvasElement>('.petals'));
    const doors = one<HTMLButtonElement>('.doors');
    const root = document.documentElement;
    root.style.overflow = 'hidden';

    const context = gsap.context(() => {
      if (!reduced) gsap.fromTo('.plate', { scale: 1 }, { scale: 1.035, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }, page);

    const opened = () => {
      doors.style.display = 'none';
      root.style.overflow = '';
      one('nav').classList.add('ready');
      one<HTMLElement>('h1').focus({ preventScroll: true });
    };
    doors.addEventListener('click', () => {
      if (doors.classList.contains('go')) return;
      doors.classList.add('go');
      page.classList.add('open');
      if (reduced) return opened();
      context.add(() => {
        gsap.timeline({ onComplete: opened })
          .to('.plate', { opacity: 0, scale: 0.9, duration: 0.35, overwrite: true })
          .to('.light', { opacity: 1, duration: 0.3 }, 0.1)
          .to('.leaf.left', { rotationY: -104, duration: 2.4, ease: 'power2.inOut' }, 0.3)
          .to('.leaf.right', { rotationY: 104, duration: 2.4, ease: 'power2.inOut' }, 0.3)
          .to('.shade', { opacity: 0.62, duration: 2.1, ease: 'power1.in' }, 0.3)
          .to('.light', { opacity: 0, duration: 1.3, ease: 'power1.inOut' }, 1.5)
          .from('.hero .inside', { scale: 1.07, duration: 2.6, ease: 'power2.out' }, 0.5)
          .add(() => rain(9), 1.4);
      });
    }, { signal });
    page.addEventListener('revealed', () => { if (!reduced) rain(6); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.12 });
    page.querySelectorAll('.rv, .mihrab').forEach((e) => seen.observe(e));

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
      rain(0);
      seen.disconnect();
      quiet.disconnect();
      root.style.overflow = '';
    };
  }, []);

  return <span ref={anchor} hidden />;
}
