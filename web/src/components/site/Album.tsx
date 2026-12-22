'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import './motion';

/** D'où part chaque photo : à gauche, en haut, penchée. */
const FROM = [[-14, 30, -14], [6, -34, 9], [20, 24, -8], [24, -20, 15], [-16, 22, -11], [4, 44, 7], [-26, -30, 12]] as const;

/** Les photos en désordre se rangent pendant qu'on descend. */
export function Album() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
      const tidy = gsap.timeline({ scrollTrigger: { trigger: '.album-pin', start: 'top top', end: '+=130%', pin: true, scrub: 0.5 } });
      gsap.utils.toArray<HTMLElement>('.mos figure').forEach((f, i) => {
        const [x, y, rotation] = FROM[i]!;
        tidy.from(f, { xPercent: x * 3, yPercent: y * 1.6, rotation, scale: 0.78, ease: 'power2.inOut', duration: 1 }, i * 0.06);
      });
      tidy.from('.mos figcaption', { scale: 0, transformOrigin: '0 100%', stagger: 0.05, duration: 0.3, ease: 'back.out(2)' }, 1.05);
      tidy.to({}, { duration: 0.35 });
    });
  }, { scope: root });
  return (
    <section className="album" id="album" ref={root}>
      <div className="album-pin">
        <h2>Et le lendemain, les photos sont déjà rangées</h2>
        <div className="mos">
          <figure className="m1"><img src="/site/makeup.webp" alt="La mariée pendant son make-up" /><figcaption>Make-up</figcaption></figure>
          <figure className="m2"><img src="/site/danse.webp" alt="Une femme saute en dansant le sabar la nuit" /><figcaption>Soirée</figcaption></figure>
          <figure className="m3"><img src="/site/henne.webp" alt="Mains de mariée avec henné et bracelets en or" /><figcaption>Henné</figcaption></figure>
          <figure className="m4"><img src="/site/hommes.webp" alt="Trois hommes en boubou se saluent en riant" /><figcaption>Arrivées</figcaption></figure>
          <figure className="m5"><img src="/site/thieb.webp" alt="Un grand plat de thiéboudienne" /><figcaption>Repas</figcaption></figure>
          <figure className="m6"><img src="/site/amis.webp" alt="Trois amis rient devant un téléphone" /><figcaption>Amis</figcaption></figure>
          <figure className="m7"><img src="/site/attaya.webp" alt="Trois verres d’attaya et une théière bleue" /><figcaption>Attaya</figcaption></figure>
        </div>
        <p className="under">Un album par moment. Les invités ajoutent leurs photos, la famille à l’étranger voit tout.</p>
      </div>
    </section>
  );
}
