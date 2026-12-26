'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { sendToFamily } from '@/templates/shared/souvenirs/send';
import { isPhone, typedPhone } from './sheet';
import { I, Phone } from './ui';

const LONGEST = 180;
const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
const never = () => () => {};
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Le client raconte sa fête. Aucune IA n'écoute : une personne de Xew remplit la fiche. */
export function Recorder({ phone, onPhone, onSent }: { phone: string; onPhone: (phone: string) => void; onSent: () => void }) {
  const [voice, setVoice] = useState<{ blob: Blob; url: string }>();
  const [seconds, setSeconds] = useState<number>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const recorder = useRef<MediaRecorder>(undefined);
  const speaks = useSyncExternalStore(never, canRecord, () => true);
  const live = seconds !== undefined;

  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => setSeconds((s) => (s ?? 0) + 1), 1000);
    return () => clearInterval(timer);
  }, [live]);
  useEffect(() => { if ((seconds ?? 0) >= LONGEST) recorder.current?.stop(); }, [seconds]);
  useEffect(() => () => { if (recorder.current?.state === 'recording') recorder.current.stop(); }, []);

  const record = async () => {
    setError('');
    try {
      const sound = await navigator.mediaDevices.getUserMedia({ audio: true });
      const parts: Blob[] = [];
      const r = new MediaRecorder(sound, { audioBitsPerSecond: 40_000 });
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = () => {
        sound.getTracks().forEach((t) => t.stop());
        const blob = new Blob(parts, { type: r.mimeType });
        setSeconds(undefined);
        setVoice({ blob, url: URL.createObjectURL(blob) });
      };
      recorder.current = r;
      r.start();
      setVoice(undefined);
      setSeconds(0);
    } catch {
      setError('Autorise le micro pour parler, puis touche de nouveau.');
    }
  };

  const send = async () => {
    if (!voice) return setError('Touche le micro et raconte ta fête.');
    if (!isPhone(phone)) return setError('Il me faut ton numéro pour te répondre.');
    setBusy(true);
    const form = new FormData();
    form.set('phone', phone);
    form.set('voice', voice.blob, 'voix');
    const problem = await sendToFamily('/creer/vocal', form);
    setBusy(false);
    if (problem) return setError(problem);
    onSent();
  };

  return (
    <>
      <ul className="say"><li>Quelle fête, et pour qui</li><li>Le jour et l’heure de chaque moment</li><li>Le lieu</li><li>Ce que tu veux : site, vidéo, affiche</li></ul>
      {speaks ? (
        <>
          <button type="button" className={`rec${live ? ' live' : ''}`} aria-label={live ? 'Arrêter' : 'Commencer à parler'} onClick={() => (live ? recorder.current?.stop() : void record())}><I n={live ? 'stop' : 'mic'} /></button>
          <p className="clock" role="status">{live ? `${clock(seconds)}, touche pour finir` : voice ? 'C’est enregistré. Touche pour recommencer.' : 'Touche et parle'}</p>
          {voice && !live && <audio src={voice.url} controls />}
        </>
      ) : <p className="err">Ce navigateur ne peut pas enregistrer ta voix. Ouvre cette page dans Chrome ou Safari, ou remplis le formulaire.</p>}
      <Phone id="vphone" value={phone} onChange={(t) => onPhone(typedPhone(t))} />
      <div className="foot">{error && <p className="err" role="alert">{error}</p>}<button type="button" className="cta" disabled={busy || live} onClick={() => void send()}>{busy ? 'Envoi…' : 'Envoyer mon message'}</button></div>
    </>
  );
}
