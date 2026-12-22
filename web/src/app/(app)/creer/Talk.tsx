'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import type { ConversationState, Language } from '@/lib/api';
import { longDate } from '@/lib/dates';
import { LiveVoice, type Phase, type Utterance } from '@/lib/live-voice';
import { Bubble, Greeting } from './Bubble';
import { execute, reconnect, start } from './actions';
import { EVENT_TYPES } from './choices';

type Sheet = NonNullable<ConversationState['event']>;
type Card = 'date' | 'place' | 'price';

const LABELS: Record<Phase, string> = { idle: 'Appuie et parle', connecting: 'Un instant…', listening: 'Je t’écoute', speaking: 'Xew te parle' };
const mainOf = (sheet?: Sheet) => sheet?.details.moments?.find((m) => m.main);
const included = (sheet: Sheet) => {
  const d = sheet.details.deliverables ?? [];
  if (d.includes('SITE')) return `Site, vidéo, affiche et PDF${sheet.details.memories?.length ? ', avec les souvenirs' : ''}`;
  return [d.includes('VIDEO') && 'Vidéo d’annonce', d.includes('POSTER') && 'Affiche', d.includes('GUEST_PDF') && 'PDF pour les invités'].filter(Boolean).join(' + ');
};

const unwrap = <T,>(r: { value: T } | { error: string }): T => {
  if ('error' in r) throw new Error(r.error);
  return r.value;
};

export function Talk({ language, event, choice }: { language: Language; event?: Sheet; choice?: string }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [utterances, setUtterances] = useState<Utterance[]>([]);
  const [state, setState] = useState<ConversationState>();
  const [card, setCard] = useState<Card>();
  const [error, setError] = useState('');
  const [writing, setWriting] = useState(false);
  const voice = useRef<LiveVoice>(undefined);
  const exchange = useRef<HTMLElement>(null);
  const halo = useRef<HTMLSpanElement>(null);
  const known = useRef<ConversationState>(undefined);

  useEffect(() => () => voice.current?.stop(), []);

  const sheet = state?.event ?? event;
  const main = mainOf(sheet);
  const live = phase !== 'idle';

  /** Montre la carte de ce que l'agent vient de comprendre, pour que la personne le vérifie d'un coup d'œil. */
  const learn = (next: ConversationState) => {
    const before = mainOf(known.current?.event ?? event);
    const now = mainOf(next.event);
    if (next.accepted) setCard(undefined);
    else if (next.quotedPriceXof) setCard('price');
    else if (now?.place && now.place !== before?.place) setCard('place');
    else if (now?.date && now.date !== before?.date) setCard('date');
    known.current = next;
    setState(next);
  };

  const begin = async (picked = choice, microphone = true) => {
    if (voice.current && live) return;
    setError('');
    const mine: LiveVoice = new LiveVoice({
      onPhase: (p) => voice.current === mine && setPhase(p),
      onLevel: (level) => halo.current?.style.setProperty('--level', String(Math.min(1, level * 3))),
      onUtterances: setUtterances,
      onTool: async ({ name, args }) => {
        const { response, state: next } = unwrap(await execute(known.current!.id, name, args));
        learn(next);
        if (next.ended) mine.finish();
        return response;
      },
      reconnect: async () => unwrap(await reconnect(known.current!.id)),
      onLost: () => setError('La connexion s’est coupée. Ta fête est gardée : appuie pour reprendre.'),
    });
    voice.current = mine;
    const resumed = known.current && !known.current.ended;
    const first = resumed || event
      ? '(La personne revient. Reprends là où vous en étiez.)'
      : picked && picked !== 'Sur mesure'
        ? `(La personne vient d'ouvrir l'application et a touché « ${picked} ». Accueille-la et enregistre ce type de fête.)`
        : `(La personne vient d'ouvrir l'application${picked ? ' et a touché « Sur mesure » : sa fête ne ressemble pas aux autres' : ''}. Accueille-la.)`;
    try {
      await mine.start(async () => {
        const c = unwrap(resumed ? await reconnect(known.current!.id) : await start(known.current?.event?.id ?? event?.id));
        known.current = c.state;
        setState(c.state);
        return c;
      }, first, microphone);
    } catch (e) {
      mine.stop();
      setPhase('idle');
      const refused = e instanceof DOMException;
      setError(refused ? 'Autorise le micro pour parler avec Xew, ou appuie sur le clavier.' : e instanceof Error ? e.message : 'Réessaie dans un instant.');
    }
  };

  const answer = (text: string) => {
    setCard(undefined);
    voice.current?.say(`(${text})`);
  };
  const write = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const field = e.currentTarget.elements.namedItem('text') as HTMLInputElement;
    if (field.value.trim()) voice.current?.type(field.value.trim());
    field.value = '';
  };
  const openKeyboard = () => {
    setWriting(!writing);
    if (!writing && !live) void begin(choice, false);
  };

  const agent = utterances.findLast((u) => u.who === 'agent');
  const person = utterances.findLast((u) => u.who === 'person');
  const shown = [person, agent].filter((u) => u !== undefined).sort((a, b) => a.id - b.id);
  // Sur un petit téléphone, la dernière bulle et ses boutons restent visibles au-dessus du micro.
  useEffect(() => { if (live) exchange.current?.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [live, agent?.text, card, writing]);

  const steps = [['Type', sheet?.details.type], ['Date', main?.date], ['Lieu', main?.place], ['Style', false], ['Photos', sheet?.details.photos?.length]] as const;

  return (
    <main className="screen talk-screen">
      <header>
        <Link href="/accueil" aria-label="Retour"><Icon name="back" size={26} weight={2.2} /></Link>
        <Logo size={40} />
        <div><h1>Xew IA</h1><p>Parle wolof et français</p></div>
      </header>

      <section ref={exchange} className="exchange" aria-live="polite">
        {!live && !utterances.length && !event && <Greeting language={language} />}
        {shown.map((u) => <Bubble key={u.id} utterance={u} onReplay={() => voice.current?.replay(u)} />)}
        {!sheet?.details.type && (
          <div className="choices">
            {EVENT_TYPES.map((t) => (
              <button key={t.slug} type="button" aria-pressed={choice === t.name} onClick={() => (live ? answer(`La personne a touché « ${t.name} ».`) : begin(t.name))}>
                <span><Icon name={t.icon} /></span>{t.name}
              </button>
            ))}
          </div>
        )}
        {card === 'date' && main?.date && <p className="fact"><Icon name="cal" />{longDate(main.date)}</p>}
        {card === 'place' && main?.place && (
          <div className="place">
            <span className="map" aria-hidden="true"><Icon name="pin" /></span>
            <strong>{main.place}</strong>
            {main.landmark && <small>Repère : {main.landmark}</small>}
          </div>
        )}
        {card === 'price' && sheet && (
          <div className="price"><strong>Ta formule<b>{(state?.quotedPriceXof ?? 0).toLocaleString('fr-FR')} FCFA</b></strong><small>{included(sheet)}</small></div>
        )}
        {card && live && (
          <div className="answers">
            <button type="button" className="primary" onClick={() => answer({ date: 'La personne a touché Oui : la date est juste.', place: 'La personne a touché Oui : le lieu est juste.', price: 'La personne a touché Oui : elle accepte le prix.' }[card])}><Icon name="check" weight={2.2} />Oui</button>
            <button type="button" className="secondary" onClick={() => answer({ date: 'La personne veut changer la date.', place: 'La personne veut changer le lieu.', price: 'La personne veut changer de formule.' }[card])}>Changer</button>
          </div>
        )}
        {state?.ended && !live && <Link href="/evenements" className="primary"><Icon name="cal" weight={2.2} />Voir mes événements</Link>}
      </section>

      {!live && !utterances.length && <p className="trial">Pendant les essais, utilise de faux noms : Google peut réutiliser ce qui est dit.</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <div className="steps">
        <h2>Ton invitation se prépare</h2>
        <ol>{steps.map(([name, done]) => <li key={name} data-done={Boolean(done)}>{name}</li>)}</ol>
      </div>

      <div className="dock">
        {writing && (
          <form onSubmit={write}>
            <input name="text" aria-label="Écris à Xew" placeholder="Écris à Xew" autoComplete="off" maxLength={500} />
            <button aria-label="Envoyer" disabled={!live || phase === 'connecting'}><Icon name="send" /></button>
          </form>
        )}
        <div>
          <button type="button" className="side" aria-label="Photos" disabled><Icon name="image" /></button>
          <button type="button" className="mic" data-phase={phase} aria-label={live ? 'Arrêter' : 'Appuie et parle'} onClick={() => (live ? voice.current?.stop() : begin())}>
            <span ref={halo}><Icon name={live ? 'close' : 'mic'} size={44} weight={2.2} /></span>
          </button>
          <button type="button" className="side" aria-label="Clavier" aria-pressed={writing} onClick={openKeyboard}><Icon name="key" /></button>
        </div>
        <p role="status">{LABELS[phase]}</p>
      </div>
    </main>
  );
}
