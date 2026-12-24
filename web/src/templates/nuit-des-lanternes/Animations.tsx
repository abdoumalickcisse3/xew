'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { dust } from '../shared/dust';

/** Où sont les lanternes du mur, en part de l'image, dans l'ordre où elles s'allument. */
const LANTERNS = [[0.12, 0.73], [0.88, 0.73], [0.31, 0.435], [0.69, 0.47]] as const;

/** Donne vie à la page déjà écrite par le serveur : les lanternes, le passage sous l'arche, les apparitions, le cordon du programme. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.lanternes')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const blow = dust(one<HTMLCanvasElement>('.wind'));
    const gift = one<HTMLButtonElement>('.gift');
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const context = gsap.context(() => {}, page);

    // La lumière part de chaque lanterne et gagne le mur : le mur allumé se découvre par des cercles qui grandissent.
    const lights = one<HTMLImageElement>('.lights');
    const glow = LANTERNS.map(() => ({ r: 0 }));
    const paint = () => {
      const mask = LANTERNS.map(([x, y], i) => `radial-gradient(circle at ${x * 100}% ${y * 100}%,#000 ${glow[i]!.r * 0.35}px,#0000 ${glow[i]!.r}px)`).join();
      lights.style.setProperty('-webkit-mask-image', mask);
      lights.style.setProperty('mask-image', mask);
    };
    paint();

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
      lights.style.visibility = 'visible';
      const reach = lights.clientWidth;
      context.add(() => {
        const story = gsap.timeline({ onComplete: opened })
          .to('.gift .hint,.gift .spot', { opacity: 0, duration: 0.25 }, 0);
        // Les lanternes s'allument l'une après l'autre, avec un petit sursaut de flamme.
        LANTERNS.forEach(([x, y], i) => {
          const at = 0.15 + i * 0.42;
          story
            .to(glow[i]!, { r: reach * 0.42, duration: 0.5, ease: 'power2.out', onUpdate: paint }, at)
            .to(glow[i]!, { r: reach * 1.7, duration: 1.5, ease: 'power1.inOut', onUpdate: paint }, at + 0.5)
            .add(() => blow(7, x, Math.min(0.9, (y * lights.clientHeight) / innerHeight)), at);
        });
        story
          .to('.gift .label', { opacity: 0, duration: 0.6, ease: 'power1.in' }, 2.3)
          // On passe sous l'arche : le mur vient vers nous bien plus vite que la mosquée.
          .to('.gift .wall', { scale: 4.2, duration: 2.7, ease: 'power2.in' }, 2.1)
          .to('.gift .far', { scale: 1.45, duration: 3.3, ease: 'power1.in' }, 2.1)
          .add(() => blow(16, 0.5, 0.5), 3.6)
          .to('.gift .wall', { opacity: 0, duration: 0.5 }, 4.35)
          .to(gift, { opacity: 0, duration: 1, ease: 'power1.inOut' }, 4.75)
          .from('.hero .scene', { scale: 1.35, opacity: 0, duration: 1.6, ease: 'power2.out' }, 4.75)
          .from('.hero .words > *', { opacity: 0, y: 18, duration: 0.9, stagger: 0.16, ease: 'power2.out' }, 5.2);
      });
    }, { signal });
    page.addEventListener('revealed', () => { if (!reduced) blow(22, 0.5, 0.4); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.14 });
    page.querySelectorAll('.rv').forEach((e) => seen.observe(e));

    // Le cordon descend et les lanternes s'allument à mesure que l'invité lit le programme.
    const cord = page.querySelector<HTMLElement>('.cord');
    const steps = [...page.querySelectorAll<HTMLElement>('.program li')];
    const follow = () => {
      if (!cord) return; // Le jour de la fête et après, il n'y a plus de programme.
      const { top, height } = cord.getBoundingClientRect();
      const grown = Math.min(height, Math.max(0, innerHeight * 0.68 - top));
      cord.style.setProperty('--grown', `${grown}px`);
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
