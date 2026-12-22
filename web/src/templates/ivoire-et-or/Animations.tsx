'use client';

import { useEffect, useRef } from 'react';

const OR = ['var(--gold2)', 'var(--gold)', 'var(--on-deep)', 'var(--gold2)', '#ffffff'];

/** Donne vie à la page déjà écrite par le serveur : enveloppe, confettis, apparitions, menu. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.ivoire')!;
    const one = <T extends HTMLElement>(s: string) => page.querySelector<T>(s)!;
    const all = (s: string) => [...page.querySelectorAll<HTMLElement>(s)];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const timers: number[] = [];
    const observers: IntersectionObserver[] = [];
    const watch = (targets: HTMLElement[], options: IntersectionObserverInit, done: (e: IntersectionObserverEntry, o: IntersectionObserver) => void) => {
      const o = new IntersectionObserver((es) => es.forEach((e) => done(e, o)), options);
      targets.forEach((c) => o.observe(c));
      observers.push(o);
    };

    const confetti = (n: number) => {
      if (reduced) return;
      for (let i = 0; i < n; i++) {
        const c = document.createElement('i');
        c.style.cssText = `left:${Math.random() * 100}vw;background:${OR[i % OR.length]};--dx:${(Math.random() - 0.5) * 300}px;animation-duration:${4 + Math.random() * 5}s;animation-delay:${Math.random() * 2}s`;
        c.onanimationend = () => c.remove();
        one('.fx').append(c);
      }
    };

    const intro = one<HTMLButtonElement>('.intro');
    document.body.style.overflow = 'hidden';
    intro.addEventListener('click', () => {
      if (intro.classList.contains('go')) return;
      intro.classList.add('go');
      confetti(40);
      timers.push(window.setTimeout(() => {
        intro.classList.add('gone');
        intro.inert = true;
        document.body.style.overflow = '';
        confetti(90);
      }, reduced ? 0 : 2200));
    }, { signal: abort.signal });

    watch(all('.rv'), { threshold: 0.1 }, (e, o) => {
      if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); }
    });
    const links = all('nav a');
    watch(all('section[id]'), { rootMargin: '-45% 0px -50% 0px' }, (e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('act', a.getAttribute('href') === `#${e.target.id}`));
    });
    watch([one('.hero')], { threshold: 0.35 }, (e) => one('nav').classList.toggle('on', !e.isIntersecting));
    const gallery = page.querySelector<HTMLElement>('.gal');
    if (gallery) watch(all('.gal figure'), { root: gallery, threshold: 0.6 }, (e) => e.target.classList.toggle('cur', e.isIntersecting));

    return () => {
      abort.abort();
      timers.forEach(clearTimeout);
      observers.forEach((o) => o.disconnect());
      document.body.style.overflow = '';
    };
  }, []);

  return <span ref={anchor} hidden />;
}
