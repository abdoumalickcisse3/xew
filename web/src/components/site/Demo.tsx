'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useChosenDate } from './ChosenDate';
import { conversation, demoNames, type DemoKey, type Step } from './demos';
import { Invitation } from './Invitation';
import { calm } from './motion';
import { Wave } from './Wave';

const STEPS = ['Type', 'Date', 'Lieu', 'Style', 'Photos'];
/** Le temps que la personne parle, bouton allumé. */
const TALKING = 1000;

const view = (step: Step, last: boolean, picked: boolean): ReactNode => {
  if ('who' in step) return <div className={`msg ${step.who}`}>{step.who === 'me' && <Wave bars={26} moving={last} />}<p lang="wo">{step.line[0]}</p><small>{step.line[1]}</small></div>;
  if ('fact' in step) return <div className="fact"><svg><use href={`#i-${step.fact}`} /></svg><span>{step.text}</span><em><svg><use href="#i-check" /></svg></em></div>;
  if ('styles' in step) return <div className="sty">{step.styles.map((s, i) => <div key={s} className={picked && i === 0 ? 'pick' : undefined} style={{ backgroundImage: `url(/site/t-${s}.webp)` }} />)}</div>;
  return <div className="done" style={{ backgroundImage: `url(/site/${step.photo}.webp)` }}><Invitation kind={step.card} date={step.date} /></div>;
};

/** Un téléphone qui rejoue un message vocal, puis la fiche que l'équipe Xew prépare. */
export function Demo() {
  const root = useRef<HTMLDivElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const { date } = useChosenDate();
  const [key, setKey] = useState<DemoKey>('mariage');
  const [take, setTake] = useState(0);
  const [seen, setSeen] = useState(0);
  const [talking, setTalking] = useState(false);
  const [picked, setPicked] = useState(false);
  const beats = conversation(key, date);

  // La démo part toute seule la première fois qu'on la voit.
  useEffect(() => {
    const watcher = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      watcher.disconnect();
      setTake((t) => t || 1);
    }, { threshold: 0.35 });
    watcher.observe(root.current!.querySelector('.phone')!);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!take) return;
    let alive = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));
    setSeen(0);
    setTalking(false);
    setPicked(false);
    void (async () => {
      for (const [i, { before, step }] of conversation(key, date).entries()) {
        const mine = 'who' in step && step.who === 'me';
        if (mine) {
          await wait(before - TALKING);
          if (!alive) return;
          setTalking(true);
        }
        await wait(mine ? TALKING : before);
        if (!alive) return;
        setTalking(false);
        setSeen(i + 1);
        if ('styles' in step) {
          await wait(1300);
          if (!alive) return;
          setPicked(true);
        }
      }
    })();
    return () => { alive = false; };
  }, [take, key, date]);

  useGSAP(() => {
    const box = chat.current!;
    const last = box.lastElementChild as HTMLElement | null;
    if (last && !calm()) gsap.from(last, { y: 26, scale: 0.94, opacity: 0, duration: 0.5, ease: 'back.out(1.5)', transformOrigin: last.dataset.mine === 'true' ? '100% 100%' : '0 100%' });
    box.scrollTo({ top: box.scrollHeight, behavior: calm() ? 'auto' : 'smooth' });
  }, { dependencies: [seen], scope: chat });

  const done = Math.max(seen ? beats[seen - 1]!.done : 0, picked ? 4 : 0);
  const play = (next: DemoKey) => {
    setKey(next);
    setTake((t) => t + 1);
  };
  return (
    <div className="demo" id="demo" ref={root}>
      <div className="chips" role="group" aria-label="Choisir la démo">
        {demoNames.map((d) => <button key={d.key} type="button" aria-pressed={d.key === key} onClick={() => play(d.key)}>{d.name}</button>)}
      </div>
      <div className="phone"><div className="screen">
        <div className="bar"><span>9:41</span><i /><span className="batt" /></div>
        <div className="who"><span className="ava"><svg><use href="#cal-only" /></svg></span><div><b>Xew</b><small>Une personne t’écoute</small></div></div>
        <div className="chat" ref={chat} aria-live="off">
          {beats.slice(0, seen).map(({ step }, i) => <div key={`${take}-${i}`} className="turn" data-mine={'who' in step && step.who === 'me'}>{view(step, i === seen - 1, picked)}</div>)}
        </div>
        <div className="steps">{STEPS.map((s, i) => <span key={s} className={i < done ? 'ok' : undefined}>{s}</span>)}</div>
        <div className="dock"><button type="button" className={`mic${talking ? ' on' : ''}`} aria-label="Rejouer la démo" onClick={() => play(key)}><svg><use href="#i-mic" /></svg></button><small>{talking ? 'On t’écoute…' : seen === beats.length ? 'Rejouer' : 'Appuie et parle'}</small></div>
      </div></div>
    </div>
  );
}
