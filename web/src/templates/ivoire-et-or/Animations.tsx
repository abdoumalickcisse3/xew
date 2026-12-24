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
    let rain = 0;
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

    // Quelques étincelles dorées dans chaque partie.
    const sparks = reduced ? [] : all('section:not(.hero)').flatMap((section) => Array.from({ length: 5 }, () => {
      const spark = document.createElement('i');
      spark.className = 'spark';
      spark.style.cssText = `left:${Math.random() * 95}%;top:${Math.random() * 95}%;animation-delay:${Math.random() * 3}s`;
      section.append(spark);
      return spark;
    }));

    // Le jour de la fête et après, il n'y a plus de réponse à donner : pas de boutons rapides.
    const quick = page.querySelector<HTMLElement>('.quick');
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
        quick?.classList.add('on');
        // Une pluie très légère continue, sauf quand l'onglet est caché.
        rain = window.setInterval(() => document.hidden || confetti(6), 2500);
      }, reduced ? 0 : 2200));
    }, { signal: abort.signal });

    watch(all('.rv'), { threshold: 0.1 }, (e, o) => {
      if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); }
    });
    const links = all('nav a');
    watch(all('section[id]'), { rootMargin: '-45% 0px -50% 0px' }, (e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('act', a.getAttribute('href') === `#${e.target.id}`));
    });
    watch([one('.hero')], { threshold: 0.35 }, (e) => {
      one('nav').classList.toggle('on', !e.isIntersecting);
      quick?.classList.toggle('hero', e.isIntersecting);
    });
    // Les boutons rapides s'effacent quand l'invité est déjà sur le lieu ou la réponse, et devant le mot de la fin.
    const reached = new Set<Element>();
    watch(all('#lieux, #reponse, #merci'), { threshold: 0.2 }, (e) => {
      if (e.isIntersecting) reached.add(e.target); else reached.delete(e.target);
      quick?.classList.toggle('hide', reached.size > 0);
    });

    return () => {
      abort.abort();
      timers.forEach(clearTimeout);
      clearInterval(rain);
      sparks.forEach((s) => s.remove());
      observers.forEach((o) => o.disconnect());
      document.body.style.overflow = '';
    };
  }, []);

  return <span ref={anchor} hidden />;
}
