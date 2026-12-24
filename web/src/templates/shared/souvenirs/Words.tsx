'use client';

import { useRef, useState } from 'react';
import type { GuestWord } from '@/lib/api';

const FIRST = 6;
const BARS = Array.from({ length: 22 }, (_, k) => k);

function Voice({ src, name, i }: { src: string; name: string; i: number }) {
  const sound = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  return (
    <button type="button" className={on ? 'voice on' : 'voice'} aria-label={`${on ? 'Arrêter' : 'Écouter'} le mot de ${name}`} onClick={() => (on ? sound.current?.pause() : void sound.current?.play().catch(() => setOn(false)))}>
      <span className="play" aria-hidden="true">{on ? '❚❚' : '▶'}</span>
      {BARS.map((k) => <i key={k} style={{ height: `${(26 + 60 * Math.abs(Math.sin(k * 1.7 + i))).toFixed(1)}%`, animationDelay: `${(k * 0.07).toFixed(2)}s` }} />)}
      <audio ref={sound} src={src} preload="none" onPlay={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => setOn(false)} />
    </button>
  );
}

/** Les mots des invités, à lire ou à écouter. */
export function Words({ words }: { words: GuestWord[] }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul className="sv-notes">
        {(all ? words : words.slice(0, FIRST)).map((w, i) => (
          <li className="sv-card note" key={w.id}>
            {w.message && <p>« {w.message} »</p>}
            {w.voiceSrc && <Voice src={w.voiceSrc} name={w.name} i={i} />}
            <strong>{w.name}</strong>
          </li>
        ))}
      </ul>
      {!all && words.length > FIRST && <button type="button" className="line" onClick={() => setAll(true)}>Voir les {words.length} mots</button>}
    </>
  );
}
