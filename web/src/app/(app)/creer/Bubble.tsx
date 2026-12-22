'use client';

import { Icon } from '@/components/Icon';
import { useVoice } from '@/components/voice';
import type { Language } from '@/lib/api';
import { seconds, type Utterance } from '@/lib/live-voice';

/** Les barres du prototype : un dessin fixe, pas une mesure du son. */
function Wave({ bars, seed }: { bars: number; seed: number }) {
  return (
    <span className="wave" aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => <i key={i} style={{ height: 6 + Math.abs(Math.sin(i * 1.7 + seed) * 16) + (i % 3) * 2 }} />)}
    </span>
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** Un prix ne se coupe jamais en bout de ligne. */
const unbroken = (text: string) => text.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0');

/** Le premier mot de Xew, avant que la conversation commence. */
export function Greeting({ language }: { language: Language }) {
  const { playing, toggle } = useVoice('salut', language);
  return (
    <div className="bubble agent">
      <button type="button" aria-label="Écouter Xew" aria-pressed={playing} onClick={toggle}><Icon name="play" size={22} weight={2} /></button>
      <Wave bars={24} seed={1} />
      <time>0:0{language === 'WO' ? 3 : 3}</time>
      <p>Naka nga def ! Lan nga bëgg def ?<small>Bonjour ! Qu’est-ce qu’on prépare ensemble ?</small></p>
    </div>
  );
}

export function Bubble({ utterance: u, onReplay }: { utterance: Utterance; onReplay: () => void }) {
  if (u.who === 'person' && !u.sound.length) return u.text.trim() ? <p className="bubble person written">{u.text}</p> : null;
  return (
    <div className={`bubble ${u.who}`}>
      <button type="button" aria-label={u.who === 'agent' ? 'Réécouter Xew' : 'Réécouter ma phrase'} onClick={onReplay}><Icon name="play" size={22} weight={2} /></button>
      <Wave bars={u.who === 'agent' ? 24 : 26} seed={u.who === 'agent' ? 1 : 3} />
      <time>{clock(seconds(u))}</time>
      {u.who === 'agent' && <p>{unbroken(u.text)}</p>}
    </div>
  );
}
