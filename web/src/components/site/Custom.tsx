'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import './motion';

/** Le sur mesure, sur une photo qui glisse un peu. */
export function Custom() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('img', { yPercent: -14 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: root.current, scrub: true } });
    });
  }, { scope: root });
  return (
    <section className="mesure" id="mesure" ref={root}>
      <img src="/site/terrasse.webp" alt="Une longue table dressée sur une terrasse de Dakar, à la tombée de la nuit" />
      <div><h2>Ta fête ne rentre dans aucune case ?</h2><p>Gala, diplôme, retour de La Mecque, soirée d’entreprise : <a href="/creer">envoie un vocal</a> qui raconte ton idée. On te rappelle sur WhatsApp et on la dessine à la main.</p></div>
    </section>
  );
}
