'use client';

import { useEffect, useRef } from 'react';

const OR = ['#d9b86a', '#a8823a', '#f6e7c6', '#c9a457', '#ffffff'];

/** Donne vie à la page déjà écrite par le serveur : enveloppe, confettis, apparitions, menu. */
export function Animations() {
  const repere = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = repere.current!.closest<HTMLElement>('.ivoire')!;
    const un = <T extends HTMLElement>(s: string) => page.querySelector<T>(s)!;
    const tous = (s: string) => [...page.querySelectorAll<HTMLElement>(s)];
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fin = new AbortController();
    const minuteries: number[] = [];
    const observateurs: IntersectionObserver[] = [];
    const observer = (cibles: HTMLElement[], options: IntersectionObserverInit, fait: (e: IntersectionObserverEntry, o: IntersectionObserver) => void) => {
      const o = new IntersectionObserver((es) => es.forEach((e) => fait(e, o)), options);
      cibles.forEach((c) => o.observe(c));
      observateurs.push(o);
    };

    const confettis = (n: number) => {
      if (calme) return;
      for (let i = 0; i < n; i++) {
        const c = document.createElement('i');
        c.style.cssText = `left:${Math.random() * 100}vw;background:${OR[i % OR.length]};--dx:${(Math.random() - 0.5) * 300}px;animation-duration:${4 + Math.random() * 5}s;animation-delay:${Math.random() * 2}s`;
        c.onanimationend = () => c.remove();
        un('.fx').append(c);
      }
    };

    const intro = un<HTMLButtonElement>('.intro');
    document.body.style.overflow = 'hidden';
    intro.addEventListener('click', () => {
      if (intro.classList.contains('go')) return;
      intro.classList.add('go');
      confettis(40);
      minuteries.push(window.setTimeout(() => {
        intro.classList.add('gone');
        intro.inert = true;
        document.body.style.overflow = '';
        confettis(90);
      }, calme ? 0 : 2200));
    }, { signal: fin.signal });

    observer(tous('.rv'), { threshold: 0.1 }, (e, o) => {
      if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); }
    });
    const liens = tous('nav a');
    observer(tous('section[id]'), { rootMargin: '-45% 0px -50% 0px' }, (e) => {
      if (e.isIntersecting) liens.forEach((a) => a.classList.toggle('act', a.getAttribute('href') === `#${e.target.id}`));
    });
    observer([un('.hero')], { threshold: 0.35 }, (e) => un('nav').classList.toggle('on', !e.isIntersecting));
    const galerie = page.querySelector<HTMLElement>('.gal');
    if (galerie) observer(tous('.gal figure'), { root: galerie, threshold: 0.6 }, (e) => e.target.classList.toggle('cur', e.isIntersecting));

    return () => {
      fin.abort();
      minuteries.forEach(clearTimeout);
      observateurs.forEach((o) => o.disconnect());
      document.body.style.overflow = '';
    };
  }, []);

  return <span ref={repere} hidden />;
}
