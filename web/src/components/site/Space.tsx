'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { calm, ScrollTrigger, useNarrow } from './motion';

const COMING = 184;
const ANSWERS = [
  { label: 'Viennent', count: COMING, width: '100%' },
  { label: 'Pas encore répondu', count: 37, width: '20%' },
  { label: 'Ne viennent pas', count: 12, width: '6.5%' },
];

const Announce = () => (
  <>
    <div className="poster a"><img src="/site/musulman.webp" alt="" loading="lazy" /><div><strong>Awa &amp; Ibrahima</strong><span>10 avril 2027</span></div></div>
    <div className="poster b"><img src="/site/henne.webp" alt="" loading="lazy" /><div><strong>Le henné d’Awa</strong><span>Jeudi 8 avril, 17 h</span></div></div>
    <div className="poster c"><small>Bismillah</small><strong>Awa<br />&amp; Ibrahima</strong><span>vous invitent à leur mariage</span><b>Samedi 10 avril 2027</b><span>Dakar</span></div>
  </>
);

function Count({ on }: { on: boolean }) {
  const [shown, setShown] = useState(COMING);
  useEffect(() => {
    if (!on || calm()) return;
    const counter = { n: 0 };
    const tween = gsap.to(counter, { n: COMING, duration: 1.3, ease: 'power3.out', onUpdate: () => setShown(Math.round(counter.n)) });
    return () => {
      tween.kill();
      setShown(COMING);
    };
  }, [on]);
  return (
    <>
      <div className="count"><strong>{shown}</strong><span>invités viennent</span></div>
      <div className="bars">{ANSWERS.map(({ label, count, width }) => <p key={label}><span>{label}</span><b>{count}</b><i style={{ '--w': width } as CSSProperties} /></p>)}</div>
      <ul className="ppl">
        <li><i>TB</i><b>Tata Bineta</b><span>vient avec 4 personnes</span></li>
        <li><i>MS</i><b>Moussa Sarr</b><span>vient</span></li>
        <li><i>OD</i><b>Oncle Demba</b><span className="ask">à relancer</span></li>
      </ul>
    </>
  );
}

const Meet = () => (
  <>
    <img src="/site/porte.webp" alt="Une maison décorée de tissu blanc et de bougainvilliers, les chaises alignées dans la rue" loading="lazy" />
    <div className="route"><svg><use href="#i-pin" /></svg><div><b>Chez la famille Ndiaye</b><span>Ouakam, Dakar. À 14 minutes de toi</span></div><p><span>Google Maps</span><span>Yango</span></p></div>
  </>
);

const BEATS: { title: string; text: string; scene: (on: boolean) => ReactNode }[] = [
  { title: 'J-30, on annonce', text: 'Le site part sur WhatsApp en un geste. Les affiches sont prêtes pour le statut, le post et l’imprimeur, dans le même style.', scene: () => <Announce /> },
  { title: 'J-7, on compte', text: 'Les invités répondent sur le site, sans rien installer. Tu vois qui vient, et un bouton relance ceux qui n’ont pas répondu.', scene: (on) => <Count on={on} /> },
  { title: 'Le grand jour, on se retrouve', text: 'L’itinéraire s’ouvre dans Google Maps, la course se commande sur Yango. Plus personne n’appelle pour demander le chemin.', scene: () => <Meet /> },
];

/** Avant la fête, puis le jour même. La scène suit le texte ; sur téléphone, chacune se range sous le sien. */
export function Space() {
  const root = useRef<HTMLElement>(null);
  const narrow = useNarrow();
  const [current, setCurrent] = useState(0);
  useGSAP(() => {
    const beats = gsap.utils.toArray<HTMLElement>('.beat');
    ScrollTrigger.create({
      trigger: root.current, start: 'top bottom', end: 'bottom top',
      onUpdate: () => setCurrent(Math.max(0, beats.findLastIndex((b) => b.getBoundingClientRect().top < innerHeight * 0.66))),
    });
  }, { scope: root });
  // Les scènes ont changé de place : les repères des animations plus bas aussi.
  useEffect(() => ScrollTrigger.refresh(), [narrow]);

  const scene = (i: number) => {
    const on = narrow || i === current;
    return <div key={i} className={`sc${on ? ' on' : ''}`} id={`s${i}`}>{BEATS[i]!.scene(on)}</div>;
  };
  return (
    <section className="space" id="espace" ref={root}>
      <div className="space-txt">
        <h2>L’invitation n’est que le début</h2>
        {BEATS.map(({ title, text }, i) => <div key={title} className="beat"><h3>{title}</h3><p>{text}</p>{narrow && scene(i)}</div>)}
      </div>
      <div className="stage">{!narrow && BEATS.map((_, i) => scene(i))}</div>
    </section>
  );
}
