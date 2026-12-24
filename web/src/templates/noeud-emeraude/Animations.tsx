'use client';

import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { dust } from '../shared/dust';

/** Le nœud qui se défait, image par image. Il est rendu en 3D d'avance : rien de lourd à calculer pour le téléphone. */
const FRAMES = 30;
/** Le ruban tombe plus bas que le nœud : le canvas descend jusque-là. */
const TALL = 1840 / 1080;
const IMG = '/templates/noeud-emeraude';

/** Donne vie à la page déjà écrite par le serveur : le nœud, l'écrin, les apparitions, le bijou du programme. */
export function Animations() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current!.closest<HTMLElement>('.emeraude')!;
    const one = <T extends Element>(s: string) => page.querySelector<T>(s)!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const abort = new AbortController();
    const { signal } = abort;
    const spark = dust(one<HTMLCanvasElement>('.dust'));
    const gift = one<HTMLButtonElement>('.gift');
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const context = gsap.context(() => {}, page);

    const canvas = one<HTMLCanvasElement>('canvas.bow');
    const frames = reduced ? [] : Array.from({ length: FRAMES }, (_, i) => {
      const image = new Image();
      image.src = `${IMG}/defait-${String(i).padStart(2, '0')}.webp`;
      return image;
    });
    const paint = (at: number) => {
      // Sur un réseau lent, une image pas encore arrivée est sautée : la précédente reste.
      const image = frames[Math.round(at)];
      if (!image?.complete || !image.naturalWidth) return;
      if (canvas.width !== image.naturalWidth) [canvas.width, canvas.height] = [image.naturalWidth, Math.round(image.naturalWidth * TALL)];
      const g = canvas.getContext('2d')!;
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.drawImage(image, 0, 0);
      one<HTMLElement>('img.bow').style.visibility = 'hidden';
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
      const bow = { at: 0 };
      context.add(() => {
        gsap.timeline({ onComplete: opened })
          .to('.gift .hint', { opacity: 0, duration: 0.25 }, 0)
          .to('.gift .gem', { scale: 1.16, duration: 0.35, ease: 'back.out(3)' }, 0)
          .add(() => spark(34, 0.5, 0.5), 0.15)
          .to('.gift .gem', { y: '-=70', scale: 1.3, opacity: 0, duration: 0.7, ease: 'power2.in' }, 0.4)
          // Les boucles rentrent dans le nœud, puis le ruban s'en va de chaque côté.
          .to(bow, { at: FRAMES - 1, duration: 1.6, ease: 'sine.inOut', onUpdate: () => paint(bow.at) }, 0.55)
          .to('canvas.bow', { opacity: 0, duration: 0.15 }, 2.15)
          .to('.beam', { opacity: 1, scaleY: 1, duration: 1.1, ease: 'power2.in' }, 1.75)
          .to('.lid.top', { rotationX: 104, duration: 1.7, ease: 'power2.in' }, 2.05)
          .to('.lid.low', { rotationX: -104, duration: 1.7, ease: 'power2.in' }, 2.05)
          .to('.lid .sheen', { opacity: 0.55, duration: 1.2 }, 2.4)
          .add(() => spark(70, 0.5, 0.5), 2.5)
          .to('.flood', { opacity: 1, duration: 0.7, ease: 'power1.in' }, 2.95)
          .set('.beam', { opacity: 0 }, 3.7)
          .from('.hero .scene', { scale: 1.12, duration: 2.4, ease: 'power2.out' }, 3.5)
          .to('.flood', { opacity: 0, duration: 1.3, ease: 'power1.inOut' }, 3.7)
          .from('.hero .words > *', { opacity: 0, y: 18, duration: 0.9, stagger: 0.16, ease: 'power2.out' }, 3.8)
          .add(() => spark(24, 0.5, 0.35), 3.9);
      });
    }, { signal });
    page.addEventListener('revealed', () => { if (!reduced) spark(70, 0.5, 0.5); }, { signal });

    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      seen.unobserve(e.target);
    }), { threshold: 0.14 });
    page.querySelectorAll('.rv').forEach((e) => seen.observe(e));

    // Le bijou descend le long du ruban à mesure que l'invité lit le programme.
    const ribbon = page.querySelector<HTMLElement>('.fall');
    const steps = [...page.querySelectorAll<HTMLElement>('.program li')];
    const follow = () => {
      if (!ribbon) return; // Le jour de la fête et après, il n'y a plus de programme.
      const { top, height } = ribbon.getBoundingClientRect();
      const reached = Math.min(height, Math.max(0, innerHeight * 0.55 - top));
      ribbon.style.setProperty('--slid', `${reached}px`);
      steps.forEach((s) => s.classList.toggle('now', s.offsetTop + 40 <= reached));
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
