'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { loadPetals, petalWind } from '../shared/petals';

/** Le couvercle qui se lève, image par image. Il est rendu en 3D d'avance : rien de lourd à calculer pour le téléphone. */
const FRAMES = 22;
const IMG = '/templates/coffret-nacre';

/** Donne vie à la page déjà écrite par le serveur : le coffret, les pétales, les apparitions, le rang de perles du programme. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.coffret')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const blow = petalWind(one<HTMLCanvasElement>('.wind'), loadPetals('coffret-nacre', 4));
    const gift = one<HTMLButtonElement>('.gift');
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const context = gsap.context(() => {}, page);

    const canvas = one<HTMLCanvasElement>('.table canvas');
    const frames = reduced ? [] : Array.from({ length: FRAMES }, (_, i) => {
      const image = new Image();
      image.src = `${IMG}/ouvert-${String(i).padStart(2, '0')}.webp`;
      return image;
    });
    const paint = (at: number) => {
      // Sur un réseau lent, une image pas encore arrivée est sautée : la précédente reste.
      const image = frames[Math.round(at)];
      if (!image?.complete || !image.naturalWidth) return;
      if (canvas.width !== image.naturalWidth) [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
      const g = canvas.getContext('2d')!;
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(image, 0, 0);
    };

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
      const lid = { at: 0 };
      context.add(() => {
        gsap.timeline({ onComplete: opened })
          .to('.gift .hint', { opacity: 0, duration: 0.25 }, 0)
          .to('.gift .label', { opacity: 0, y: -14, duration: 0.7, ease: 'power1.in' }, 0.35)
          .to(lid, { at: FRAMES - 1, duration: 2.3, ease: 'power2.inOut', onUpdate: () => paint(lid.at) }, 0.25)
          .add(() => blow(14, 0.5, 0.58, 0.8), 1.3)
          // On se penche sur le coffret, la lumière qui en sort remplit l'écran.
          .to('.gift .table', { scale: 3.1, duration: 2.6, ease: 'power2.in' }, 1.25)
          .to('.glow', { opacity: 1, duration: 1.1, ease: 'power1.in' }, 2.75)
          .add(() => blow(18, 0.5, 0.5, 1.2), 2.9)
          .set('.gift .table', { opacity: 0 }, 3.86)
          .from('.hero .scene', { scale: 1.12, duration: 2.4, ease: 'power2.out' }, 3.65)
          .to('.glow', { opacity: 0, duration: 1.3, ease: 'power1.inOut' }, 3.88)
          .from('.hero .words > *', { opacity: 0, y: 18, duration: 0.9, stagger: 0.16, ease: 'power2.out' }, 3.98);
      });
    }, { signal });
    page.addEventListener('revealed', () => { if (!reduced) blow(14, 0.5, 0.45, 0.9); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.14 });
    page.querySelectorAll('.rv').forEach((e) => seen.observe(e));

    // Le rang de perles descend à mesure que l'invité lit le programme.
    const strand = page.querySelector<HTMLElement>('.strand');
    const steps = [...page.querySelectorAll<HTMLElement>('.program li')];
    const follow = () => {
      if (!strand) return; // Le jour de la fête et après, il n'y a plus de programme.
      const { top, height } = strand.getBoundingClientRect();
      const grown = Math.min(height, Math.max(0, innerHeight * 0.68 - top));
      strand.style.setProperty('--grown', `${grown}px`);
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
