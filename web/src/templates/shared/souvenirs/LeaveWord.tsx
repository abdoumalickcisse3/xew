'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { sendToFamily } from './send';

const LONGEST = 60;
const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
const never = () => () => {};

/** Un mot écrit, dit, ou les deux : beaucoup d'aînés préfèrent parler. */
export function LeaveWord({ slug, hosts, preview }: { slug: string; hosts: string; preview: boolean }) {
  const [voice, setVoice] = useState<{ blob: Blob; url: string }>();
  const [seconds, setSeconds] = useState<number>();
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const recorder = useRef<MediaRecorder>(undefined);
  // Le serveur ne sait pas si le téléphone peut enregistrer : le bouton n'apparaît qu'ensuite.
  const speaks = useSyncExternalStore(never, canRecord, () => false);
  const recording = seconds !== undefined;

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((s) => (s ?? 0) + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);
  useEffect(() => { if ((seconds ?? 0) >= LONGEST) recorder.current?.stop(); }, [seconds]);
  useEffect(() => () => { if (recorder.current?.state === 'recording') recorder.current.stop(); }, []);

  const record = async () => {
    setError('');
    try {
      const sound = await navigator.mediaDevices.getUserMedia({ audio: true });
      const parts: Blob[] = [];
      const r = new MediaRecorder(sound, { audioBitsPerSecond: 48_000 });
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
      setError('Autorisez le micro pour parler, ou écrivez votre mot.');
    }
  };

  const send = async (form: FormData) => {
    if (!voice && !String(form.get('message')).trim()) return setError('Écrivez un mot ou enregistrez votre voix.');
    if (voice) form.set('voice', voice.blob, 'voix');
    setState('sending');
    setError('');
    const problem = preview ? undefined : await sendToFamily(`/i/${slug}/mots`, form);
    setError(problem ?? '');
    setState(problem ? 'idle' : 'sent');
  };

  if (state === 'sent') return <p className="sv-card sv-sent" role="status">Merci ! Votre mot est parti chez {hosts}.</p>;
  return (
    <form className="sv-card sv-leave" onSubmit={(e) => { e.preventDefault(); void send(new FormData(e.currentTarget)); }}>
      <label>Votre prénom<input name="name" required maxLength={40} autoComplete="given-name" /></label>
      {speaks && (
        <div className="speak">
          <button type="button" className={recording ? 'mic on' : 'mic'} onClick={() => (recording ? recorder.current?.stop() : void record())}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{recording ? <rect x="7" y="7" width="10" height="10" rx="1.5" /> : <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></>}</svg>
          </button>
          <span role="status">{recording ? `Je vous écoute… ${seconds} s. Touchez pour finir.` : voice ? 'C’est enregistré. Touchez pour recommencer.' : 'Touchez le micro et parlez'}</span>
          {voice && !recording && <audio src={voice.url} controls />}
        </div>
      )}
      <label>{speaks ? 'Ou écrivez votre mot' : 'Votre mot'}<textarea name="message" rows={3} maxLength={280} /></label>
      <button className="send" disabled={state === 'sending' || recording}>{state === 'sending' ? 'Envoi…' : 'Envoyer mon mot'}</button>
      <p className="msg erreur" role="alert">{error}</p>
    </form>
  );
}
