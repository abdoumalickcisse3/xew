'use client';

import gsap from 'gsap';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Arrow, Finger } from '../shared/Guide';

const IMG = '/templates/manuscrit-enlumine';

/** Une page blanche et un calame dans son encrier : l'invité le touche, et le calame écrit la date. */
export function InkDate({ date, children }: { date: string; children: ReactNode }) {
  const [state, setState] = useState<'blank' | 'writing' | 'done'>('blank');
  const page = useRef<HTMLDivElement>(null);
  const motion = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => () => { motion.current?.kill(); }, []);

  const finish = () => {
    setState('done');
    page.current!.dispatchEvent(new CustomEvent('revealed', { bubbles: true }));
  };
  const write = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    setState('writing');
    const pen = page.current!.querySelector<HTMLElement>('.calame')!;
    // Le bec du calame, au repos dans l'encrier : tous ses déplacements partent de là.
    const rest = { x: pen.offsetLeft + pen.offsetWidth / 2, y: pen.offsetTop + pen.offsetHeight };
    const line = gsap.timeline({ onComplete: finish }).to(pen, { y: -46, duration: 0.45, ease: 'power2.out' });
    page.current!.querySelectorAll<HTMLElement>('.hidden-date > *').forEach((word) => {
      const { offsetWidth: width, offsetHeight: height } = word;
      const lines = word.parentElement!;
      const x = lines.offsetLeft + word.offsetLeft - rest.x;
      const y = lines.offsetTop + word.offsetTop + height * 0.68 - rest.y;
      const stroke = { done: 0 };
      line
        .to(pen, { x, y: y - 14, rotation: 24, duration: 0.45, ease: 'power2.inOut' })
        .to(stroke, {
          done: 1, duration: 0.45 + width / 420, ease: 'none',
          onUpdate: () => {
            word.style.clipPath = `inset(-30% ${100 - 140 * stroke.done}% -30% -40%)`;
            gsap.set(pen, { x: x + width * stroke.done, y: y - height * 0.16 * Math.abs(Math.sin((stroke.done * width) / 11)) });
          },
        });
    });
    line.to(pen, { y: '-=60', duration: 0.35, ease: 'power1.out' }).to(pen, { x: 0, y: 0, rotation: 32, duration: 0.8, ease: 'power2.inOut' });
    motion.current = line;
  };

  return (
    <div className={`ink ${state}`} ref={page}>
      <div className="folio">
        <time className="hidden-date" aria-hidden={state !== 'done'}>{date.split(' ').map((word, i) => <span key={i}>{word}</span>)}</time>
        <img className="well" src={`${IMG}/encrier.webp`} alt="" loading="lazy" />
        <img className="calame" src={`${IMG}/calame.webp`} alt="" loading="lazy" />
        <button type="button" className="write" aria-label="Voir la date" disabled={state !== 'blank'} onClick={write}>{state === 'blank' && <Finger />}</button>
      </div>
      {state === 'blank' && <div className="reveal"><Arrow /><p>Touchez l’encrier pour écrire la date</p></div>}
      <div className="after" inert={state !== 'done'}>{children}</div>
    </div>
  );
}
