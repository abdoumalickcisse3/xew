'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { type CSSProperties, Fragment, useRef } from 'react';
import { calm } from './motion';

const PIECES = [
  { text: 'Xew, en wolof, c’est', photo: 'danse' },
  { text: 'la fête. Celle qu’on prépare en famille,', photo: 'bazin' },
  { text: 'qu’on annonce à tout le quartier, et dont on garde', photo: 'henne' },
  { text: 'les photos toute la vie.' },
];

/** La phrase qui s'allume mot après mot, avec des photos qui s'ouvrent dedans. */
export function Word() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (calm()) return;
    gsap.from('.big span', { opacity: 0.2, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.big', start: 'top 78%', end: 'bottom 48%', scrub: true } });
    gsap.utils.toArray<HTMLElement>('.pill').forEach((p) => gsap.from(p, { width: 0, ease: 'power2.out', scrollTrigger: { trigger: p, start: 'top 82%', end: 'top 52%', scrub: true } }));
  }, { scope: root });
  return (
    <section className="say" id="say" ref={root}>
      <p className="big">
        {PIECES.map(({ text, photo }) => (
          <Fragment key={text}>
            {text.split(' ').map((word, i) => <Fragment key={i}><span>{word}</span> </Fragment>)}
            {photo && <><i className="pill" style={{ '--p': `url(/site/t-${photo}.webp)` } as CSSProperties} /> </>}
          </Fragment>
        ))}
      </p>
    </section>
  );
}
