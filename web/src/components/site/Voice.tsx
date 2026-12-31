'use client';

import { useEffect, useRef, useState } from 'react';
import { Demo } from './Demo';
import { calm } from './motion';
import { Wave } from './Wave';

const FACTS = [
  ['Wolof ou français', 'Tu passes de l’un à l’autre dans la même phrase, comme à la maison.'],
  ['Une vraie personne', 'Quelqu’un de Xew écoute ton message et remplit ta fiche à ta place.'],
  ['Tu relis avant de payer', 'Ta fiche arrive sur WhatsApp. Tu corriges, tu choisis ton modèle, puis tu paies.'],
] as const;

/** Une grand-mère envoie son vocal, et la démo répond. */
export function Voice() {
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(false);
  // La vidéo ne tourne que lorsqu'on la voit : la batterie et le forfait des visiteurs comptent.
  useEffect(() => {
    const watcher = new IntersectionObserver(([e]) => {
      const on = !!e?.isIntersecting && !calm();
      setLive(on);
      if (on) void video.current?.play().catch(() => undefined);
      else video.current?.pause();
    }, { threshold: 0.2 });
    watcher.observe(video.current!);
    return () => watcher.disconnect();
  }, []);
  return (
    <section className="voice" id="voix">
      <div className="voice-top">
        <h2>Si tu sais parler, tu sais t’en servir</h2>
        <p>Tu préfères ne pas remplir le formulaire ? Laisse un message vocal. Une personne de Xew t’écoute, prépare ta fiche et te l’envoie sur WhatsApp.</p>
      </div>
      <div className="voice-main">
        <figure className="mamie">
          <video ref={video} src="/site/mamie.mp4" poster="/site/mamie-poster.webp" muted loop playsInline preload="metadata" aria-label="Une grand-mère enregistre un message vocal sur son téléphone" />
          <figcaption className="note"><span className="disc"><svg><use href="#i-mic" /></svg></span><Wave bars={38} moving={live} /></figcaption>
          <div className="said" aria-hidden="true"><b lang="wo">« Dama bëgga yëgle ngente sama sët bi. »</b><span>Je veux annoncer le baptême de mon petit-enfant.</span></div>
        </figure>
        <Demo />
        <ul className="facts">{FACTS.map(([title, text]) => <li key={title}><b>{title}</b><span>{text}</span></li>)}</ul>
      </div>
    </section>
  );
}
