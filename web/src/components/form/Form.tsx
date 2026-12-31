'use client';

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { agree, askCode, login, logout, open, type Opened, parties, save } from '@/app/(form)/creer/actions';
import { sendSheet } from '@/app/(form)/commandes/actions';
import type { Party, Payable, VoiceNote } from '@/lib/customer';
import { longDate, readableTime, shortDate } from '@/lib/dates';
import { Transfer, useConfirmation } from './Pay';
import { Poster } from './Poster';
import { Recorder } from './Recorder';
import {
  type Answers, type Baby, type Birthday, changeParty, changeReligion, couple, EMPTY, firstGap, firstName, fromParty, heroProof, heroes, type Host, isChild, isDone, isPhone, modelOf, modelsFor, MODELS, type Moment, money, needsConsent, type Party as Kind, packName, PRICES, priceOf, type Religion, RELIGIONS,
  toggleMoment, toSheet, twins, typedPhone, usualFor, whatBabyNeeds, whatHeroNeeds, whatHostNeeds, whatIsMissing, who,
} from './sheet';
import { EraseParty } from './EraseParty';
import { PhotosAndPlace, ReadyToShare } from './Space';
import { Brand, I, Phone, Row, whatsApp } from './ui';

type Step = 'accueil' | 'fete' | 'noms' | 'bebe' | 'parents' | 'heros' | 'hote' | 'religion' | 'moments' | 'quand' | 'principal' | 'mot' | 'formule' | 'modele' | 'numero' | 'code' | 'choix' | 'resume' | 'payer' | 'attente' | 'photos' | 'pret' | 'vocal' | 'vocal-envoye' | 'fiche-envoyee';
const WHEN: Step[] = ['quand', 'principal'];
const LAST: Step[] = ['formule', 'modele', 'numero', 'code', 'resume', 'payer'];
/** Les écrans de chaque fête, que compte la barre d'avancement. */
const BARS: Record<Kind, Step[]> = {
  WEDDING: ['fete', 'noms', 'religion', 'moments', ...WHEN, ...LAST],
  BAPTISM: ['fete', 'bebe', 'religion', 'parents', 'moments', ...WHEN, ...LAST],
  BIRTHDAY: ['fete', 'heros', 'hote', 'moments', ...WHEN, 'mot', ...LAST],
};
/** Pas de retour depuis ceux-ci : ce qui précède est fait. */
const ARRIVED: Step[] = ['accueil', 'attente', 'photos', 'pret', 'choix', 'vocal-envoye', 'fiche-envoyee'];
/** Sur un ordinateur, l'affiche se remplit à côté de ceux-là. */
const BESIDE: Step[] = ['noms', 'bebe', 'parents', 'heros', 'hote', 'religion', 'moments', 'quand', 'principal', 'mot', 'formule', 'modele', 'numero', 'code', 'resume', 'payer', 'attente'];

const DRAFT = 'xew-fiche';
const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

type Props = {
  connected?: boolean;
  /** La fête demandée par un lien reçu sur WhatsApp. */
  wanted?: string;
  opened?: Opened;
  /** L'équipe Xew remplit la fiche d'un message vocal. */
  note?: VoiceNote;
};

/** Où reprendre une fête déjà commencée. */
function whereItIs({ party, pay }: Opened): Step {
  if (party.paidXof != null) return party.status === 'PUBLISHED' || (party.photos.length > 0 && !party.details.deliverables?.includes('SITE')) ? 'pret' : 'photos';
  if (pay?.page.transfer?.sent) return 'attente';
  return pay?.page.transfer?.notFound ? 'payer' : 'resume';
}

export function Form({ connected = false, wanted, opened, note }: Props) {
  const [a, setA] = useState<Answers>(opened ? fromParty(opened.party) : EMPTY);
  const [step, setStep] = useState<Step>(note ? 'fete' : opened ? whereItIs(opened) : wanted ? 'numero' : 'accueil');
  const [at, setAt] = useState(0);
  /** On corrige une seule réponse, puis on revient au résumé. */
  const [fixing, setFixing] = useState(false);
  const [party, setParty] = useState<Party | undefined>(opened?.party);
  const [pay, setPay] = useState<Payable | undefined>(opened?.pay);
  const [known, setKnown] = useState(connected);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [own, setOwn] = useState('');
  const [choices, setChoices] = useState<Party[]>([]);
  const [draft, setDraft] = useState<{ answers: Answers; id?: string }>();
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ eventId: string; phone: string; told: boolean }>();
  const [today, setToday] = useState('');
  /** Vrai quand la personne est venue retrouver sa fête, et non en créer une. */
  const finding = useRef(Boolean(wanted));
  const top = useRef<HTMLHeadingElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const moved = useRef(false);

  const put = (p: Partial<Answers>) => { setSaid(''); setA((o) => ({ ...o, ...p })); };
  const listen = (clip: string) => { audio.current?.pause(); audio.current = new Audio(`/aide/wo-${clip}.mp3`); void audio.current.play().catch(() => {}); };
  const go = useCallback((next: Step, moment = 0) => { audio.current?.pause(); moved.current = true; setSaid(''); setAt(moment); setStep(next); }, []);

  useEffect(() => {
    setToday(localToday());
    if (note || opened || wanted) return;
    try {
      const kept = JSON.parse(localStorage.getItem(DRAFT) ?? 'null') as { answers: Answers; id?: string } | null;
      // Un vieux brouillon n'a pas toutes les cases, et son modèle n'existe peut-être plus.
      const answers = kept?.answers && { ...EMPTY, ...kept.answers };
      if (answers && answers.party !== 'WEDDING') answers.style = modelOf(answers.style, answers.party).style;
      if (answers && who(answers)) setDraft({ ...kept, answers });
    } catch { /* Un brouillon illisible ne doit pas bloquer la page. */ }
  }, []);
  // Les réponses restent sur ce téléphone jusqu'au paiement : une page fermée par erreur ne fait rien perdre.
  useEffect(() => {
    if (note || !who(a) || party?.paidXof != null) return;
    try { localStorage.setItem(DRAFT, JSON.stringify({ answers: a, id: party?.id })); } catch { /* Navigation privée. */ }
  }, [a, party?.id, party?.paidXof, note]);
  const forgetDraft = () => { try { localStorage.removeItem(DRAFT); } catch { /* Navigation privée. */ } setDraft(undefined); };

  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  }, [step, at]);

  const paid = party?.paidXof != null;
  const back = () => {
    if (fixing) { setFixing(false); return go('resume'); }
    if (step === 'quand' && at > 0) return go('quand', at - 1);
    if (step === 'principal' || (step === BAR[BAR.indexOf('principal') + 1] && a.moments.length === 1)) return go('quand', a.moments.length - 1);
    if (step === 'numero' && finding.current) return go('accueil');
    if (step === 'resume') return go(paid ? 'pret' : 'modele');
    if (note && step === 'fete') return void location.assign('/commandes');
    if (step === 'vocal' || step === 'fete') return go('accueil');
    go(BAR[Math.max(0, BAR.indexOf(step) - 1)]!);
  };
  // Le bouton « retour » du téléphone revient à la question d'avant au lieu de quitter la page.
  const latestBack = useRef(back);
  useEffect(() => { latestBack.current = back; });
  useEffect(() => {
    if (ARRIVED.includes(step)) return;
    if (!history.state?.xew) history.pushState({ ...history.state, xew: true }, '');
    const pop = () => latestBack.current();
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, [step, at]);

  const next = (to: Step, moment = 0) => { if (fixing) { setFixing(false); go('resume'); } else go(to, moment); };
  /** Une réponse du serveur qui demande de se reconnecter ramène au numéro, sans rien perdre. */
  const askAgain = useCallback((why = '') => { setKnown(false); setCode(''); go('numero'); setSaid(why); }, [go]);
  const run = async (work: () => Promise<string | void>) => {
    if (busy) return;
    setBusy(true);
    setSaid('');
    try {
      const problem = await work();
      if (problem) setSaid(problem);
    } catch {
      setSaid('La connexion est trop faible. Tes réponses sont gardées, réessaie dans un instant.');
    } finally {
      setBusy(false);
    }
  };

  /** Rien de la fête ne reste, pas même le brouillon de ce téléphone. */
  const erased = () => { forgetDraft(); location.assign('/creer'); };

  const show = (o: Opened) => {
    setParty(o.party);
    setPay(o.pay);
    setA(fromParty(o.party));
    setAgreed(false);
    history.replaceState(history.state, '', `/creer?fete=${o.party.id}`);
    go(whereItIs(o));
  };
  /** Garde la fiche sur le serveur. Rend la fête, ou `undefined` si un message est déjà affiché. */
  const keep = async () => {
    const answer = await save(party?.id, toSheet(a, party?.details, paid));
    if (answer.expired) { askAgain(answer.error); return undefined; }
    if (answer.error !== undefined) { setSaid(answer.error); return undefined; }
    setParty(answer.party);
    history.replaceState(history.state, '', `/creer?fete=${answer.party.id}`);
    return answer.party;
  };

  /** Avec son numéro, on retrouve la fête demandée, la seule qui existe, ou la liste. */
  const find = async (list: Party[]) => {
    const one = list.find((p) => p.id === wanted) ?? (list.length === 1 && !wanted ? list[0] : undefined);
    if (one) {
      const answer = await open(one.id);
      if (answer.expired) return askAgain(answer.error);
      return answer.error !== undefined ? answer.error : show(answer.opened);
    }
    if (!list.length) return 'Aucune fête avec ce numéro. Vérifie-le, ou reviens en arrière pour en créer une.';
    setChoices(list);
    go('choix');
  };
  const retrieve = () => run(async () => {
    finding.current = true;
    if (!known) return go('numero');
    const answer = await parties();
    if (answer.expired) return askAgain();
    return answer.error !== undefined ? answer.error : find(answer.parties);
  });
  const sendCode = () => run(async () => {
    const answer = await askCode(phone);
    if (answer.error !== undefined) return answer.error;
    setCode('');
    go('code');
  });
  const enter = () => run(async () => {
    const answer = await login(phone, code);
    if (answer.error !== undefined) return answer.error;
    setKnown(true);
    if (finding.current && !who(a)) return find(answer.parties);
    if (await keep()) go('resume');
  });
  const chosen = () => {
    if (note) return go('resume');
    if (fixing || !known) return next(known ? 'resume' : 'numero');
    void run(async () => { if (await keep()) go('resume'); });
  };
  const toPayment = () => run(async () => {
    const gap = firstGap(a, today, Boolean(note));
    if (gap) { setFixing(true); return go(gap.step, gap.at); }
    const saved = await keep();
    if (!saved) return;
    if (paid) return go('pret');
    const answer = await agree(saved.id, priceOf(a));
    if (answer.expired) return askAgain(answer.error);
    if (answer.error !== undefined) return answer.error;
    setParty(answer.opened.party);
    setPay(answer.opened.pay);
    go(answer.opened.pay?.page.transfer?.sent ? 'attente' : 'payer');
  });
  const sendToCustomer = () => run(async () => {
    const gap = firstGap(a, today, Boolean(note));
    if (gap) { setFixing(true); return go(gap.step, gap.at); }
    const answer = await sendSheet(note!.id, toSheet(a));
    if (!answer.sent) return answer.error;
    setSent(answer.sent);
    go('fiche-envoyee');
  });

  const paymentChanged = (now: Payable) => {
    setPay(now);
    if (now.page.status === 'PAID' && party) {
      setParty({ ...party, paidXof: now.page.amountXof });
      forgetDraft();
      go('photos');
    } else if (step === 'attente' && now.page.transfer && !now.page.transfer.sent) go('payer');
    // Un proche a envoyé l'argent depuis son propre téléphone.
    else if (step === 'payer' && now.page.transfer?.sent) go('attente');
  };
  useConfirmation({ pay, onChange: paymentChanged }, (step === 'attente' || step === 'payer') && step);

  const BAR = BARS[a.party];
  const setBirthday = (p: Partial<Birthday>) => put({ birthday: { ...a.birthday, ...p } });
  /** Le prénom fêté, ou l'un des deux. */
  const hero = (i: 0 | 1, label: string) => (
    <label>{label}<input id={`hero${i}`} value={a.birthday.names[i]} maxLength={60} autoComplete="off" autoCapitalize="words" placeholder="Prénom" onChange={(e) => setBirthday({ names: i ? [a.birthday.names[0], e.target.value] : [e.target.value, a.birthday.names[1]] })} /></label>
  );
  /** Après le dernier moment : un mot pour les invités d'un anniversaire, sinon la formule. */
  const afterWhen: Step = a.party === 'BIRTHDAY' ? 'mot' : 'formule';
  const setBaby = (p: Partial<Baby>) => put({ baby: { ...a.baby, ...p } });
  /** Une case d'une paire : jumeaux, parents, parrain et marraine. */
  const one = (key: 'names' | 'parents' | 'sponsors', i: 0 | 1, label: ReactNode, id: string) => (
    <label>{label}<input id={id} value={a.baby[key][i]} maxLength={60} autoComplete="off" autoCapitalize="words" placeholder={key === 'names' ? 'Son prénom' : 'Prénom et nom'} onChange={(e) => setBaby({ [key]: i ? [a.baby[key][0], e.target.value] : [e.target.value, a.baby[key][1]] })} /></label>
  );
  const m = a.moments[at];
  const setM = (p: Partial<Moment>) => put({ moments: a.moments.map((x, k) => (k === at ? { ...x, ...p } : x)) });
  const models = modelsFor(a);
  const place = Math.max(0, models.findIndex((x) => x.style === modelOf(a.style, a.party).style));
  const model = models[place]!;
  const slide = (n: number) => {
    const el = strip.current, card = el?.children[n] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  useEffect(() => {
    if (step !== 'modele') return;
    if (a.style !== model.style) setA((o) => ({ ...o, style: model.style }));
    const el = strip.current, card = el?.children[place] as HTMLElement | undefined;
    if (el && card) el.scrollLeft = card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2;
  }, [step]);
  /** Le modèle choisi est celui qui s'arrête au milieu. */
  const onSlide = () => {
    const el = strip.current;
    if (!el) return;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const far = [...el.children].map((c) => Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - middle));
    const style = models[far.indexOf(Math.min(...far))]?.style;
    if (style && style !== a.style) setA((o) => ({ ...o, style }));
  };

  const [cardWidth, setCardWidth] = useState(210);
  const [besideWidth, setBesideWidth] = useState(0);
  useEffect(() => {
    const measure = () => {
      setCardWidth(Math.round(Math.max(150, Math.min(230, (innerHeight - 490) * 9 / 16))));
      setBesideWidth(innerWidth >= 960 ? Math.min(400, (innerHeight - 150) * 9 / 16) : 0);
    };
    measure();
    addEventListener('resize', measure);
    return () => removeEventListener('resize', measure);
  }, []);

  const sum = priceOf(a);
  const title = (text: string, sub?: string) => <><h1 ref={top} tabIndex={-1}>{text}</h1>{sub && <p className="sub">{sub}</p>}</>;
  const problem = said && <p className="err" role="alert">{said}</p>;
  /** Le bouton du bas ne se grise jamais : touché trop tôt, il dit ce qui manque. */
  const cta = (label: string, onClick: () => void, missing: string | false = false, fixable = true) => (
    <div className="foot">{problem}<button type="button" className="cta" disabled={busy} onClick={() => (missing ? setSaid(missing) : onClick())}>{busy ? 'Un instant…' : fixing && fixable ? 'Garder et revenir' : label}</button></div>
  );
  const correct = (to: Step, moment = 0) => { setFixing(true); go(to, moment); };

  const screens: Record<Step, () => ReactNode> = {
    accueil: () => (
      <div className="home">
        <div className="pic"><img src="/site/porte.webp" alt="Une mariée arrive devant une porte ancienne" /><a href="/" aria-label="Xew, le site"><Brand /></a></div>
        <div className="under">{title('L’invitation de ta fête, prête à partager', 'Tu réponds à quelques questions, tu choisis ton modèle, et Xew fabrique le reste.')}
          {draft && <button type="button" className="cta" onClick={() => { setA(draft.answers); if (draft.id && known) void run(async () => { const o = await open(draft.id!); if (o.opened) show(o.opened); else { const gap = firstGap(draft.answers, today); go(gap?.step ?? 'modele', gap?.at); } }); else { const gap = firstGap(draft.answers, today); go(gap?.step ?? 'modele', gap?.at); } }}>Continuer pour {who(draft.answers)}</button>}
          <button type="button" className={draft ? 'ghost' : 'cta'} onClick={() => { forgetDraft(); finding.current = false; setA(EMPTY); setParty(undefined); setPay(undefined); setAgreed(false); go('fete'); }}>{draft ? 'Commencer une autre invitation' : 'Créer mon invitation'}</button>
          <button type="button" className="ghost" onClick={() => go('vocal')}><I n="mic" />Je préfère le dire à la voix</button>
          {problem}
          <p className="fine">À partir de {money(PRICES.FILES)}. Tu vois ton modèle avec tes prénoms avant de payer. <button type="button" className="quiet" disabled={busy} onClick={() => void retrieve()}>J’ai déjà une fête</button></p></div>
      </div>),
    fete: () => <>{title('Quelle fête prépares-tu ?')}
      <div className="list">
        {([['WEDDING', 'Un mariage', 'noms'], ['BAPTISM', 'Un baptême', 'bebe'], ['BIRTHDAY', 'Un anniversaire', 'heros']] as const).map(([kind, name, first]) => (
          <button key={kind} type="button" className="big" onClick={() => { put(changeParty(a, kind)); go(first); }}><strong>{name}</strong><small>{MODELS[kind].length} modèles</small><I n="next" /></button>
        ))}</div></>,
    noms: () => <>{title('Qui se marie ?', 'Écris les prénoms exactement comme tu veux les lire sur l’invitation.')}
      <label>La mariée<input id="her" value={a.her} maxLength={60} autoComplete="off" autoCapitalize="words" placeholder="Prénom et nom" onChange={(e) => put({ her: e.target.value })} /></label>
      <label>Le marié<input id="him" value={a.him} maxLength={60} autoComplete="off" autoCapitalize="words" placeholder="Prénom et nom" onChange={(e) => put({ him: e.target.value })} /></label>
      {couple(a) && <p className="proof"><small>Sur l’invitation</small><span>{couple(a)}</span></p>}
      {cta('Continuer', () => next('religion'), (!firstName(a.her) || !firstName(a.him)) && 'Il me faut les deux prénoms.')}</>,
    bebe: () => <>{title('Qui est né ?', 'Tu peux garder le prénom secret : tes invités le découvriront quand tu le décideras.')}
      <div className="list">{([['GIRL', 'Une fille'], ['BOY', 'Un garçon'], ['TWINS', 'Des jumeaux']] as const).map(([k, name]) => <Row key={k} on={a.baby.gender === k} title={name} onClick={() => setBaby({ gender: k })} />)}</div>
      {!a.baby.secret && a.baby.gender && (twins(a) ? <div className="two same">{one('names', 0, 'Le premier', 'baby')}{one('names', 1, 'Le deuxième', 'baby2')}</div> : one('names', 0, 'Le prénom', 'baby'))}
      <div className="list"><Row box on={a.baby.secret} title="Garder le prénom secret" sub={`L’invitation dit « ${twins(a) ? 'Deux prénoms seront donnés' : 'Un prénom sera donné'} ». Tu le dévoiles d’un bouton, le jour venu.`} onClick={() => setBaby({ secret: !a.baby.secret })} /></div>
      {cta('Continuer', () => next('religion'), whatBabyNeeds(a) || false)}</>,
    heros: () => { const b = a.birthday, proof = heroProof(a); return <>{title('Qui fête son anniversaire ?')}
      <div className="list"><Row on={!b.twins} title="Une personne" onClick={() => setBirthday({ twins: false })} /><Row on={b.twins} title="Des jumeaux" onClick={() => setBirthday({ twins: true })} /></div>
      {b.twins ? <div className="two same">{hero(0, 'Le premier')}{hero(1, 'Le deuxième')}</div> : hero(0, 'Son prénom')}
      <label>{b.twins ? 'Leur âge' : 'Son âge'}<input id="age" inputMode="numeric" value={b.age} maxLength={3} autoComplete="off" onChange={(e) => setBirthday({ age: e.target.value.replace(/\D/g, '') })} /></label>
      <div className="list"><Row box on={b.hideAge} title="Ne pas dire l’âge" sub={`L’invitation dit seulement « ${b.twins ? 'leur' : 'son'} anniversaire ».`} onClick={() => setBirthday({ hideAge: !b.hideAge })} /></div>
      {proof && <p className="proof"><small>Sur l’invitation</small><span>{proof}</span></p>}
      {cta('Continuer', () => next('hote'), whatHeroNeeds(a) || false)}</>; },
    hote: () => { const b = a.birthday, many = heroes(a).length > 1, secret = b.host === 'SURPRISE'; return <>{title('Qui invite ?')}
      <div className="list">{([['SELF', many ? 'Nous, c’est notre anniversaire' : 'Moi, c’est mon anniversaire'], ['PARENTS', many ? 'Leurs parents' : 'Ses parents'], ['SURPRISE', many ? 'Leurs proches, et c’est une surprise' : 'Ses proches, et c’est une surprise', 'L’invitation demande à chacun de garder le secret.']] as [Host, string, string?][]).map(([k, name, sub]) => <Row key={k} on={b.host === k} title={name} sub={sub} onClick={() => setBirthday({ host: k })} />)}</div>
      {b.host && b.host !== 'SELF' && <label>{secret ? 'Vos prénoms' : 'Les parents'}<input id="hosts" value={b.hosts} maxLength={60} autoComplete="off" autoCapitalize="words" placeholder={secret ? 'Bineta et Cheikh' : 'Awa Diop et Modou Fall'} onChange={(e) => setBirthday({ hosts: e.target.value })} /></label>}
      {secret && <label>Tout le monde caché à <em>si tu veux</em><input id="hidden" type="time" value={b.hiddenAt} onChange={(e) => setBirthday({ hiddenAt: e.target.value })} /></label>}
      {secret && <p className="proof"><small>Sur l’invitation</small><span>Chut, {heroes(a).join(' et ')} ne {many ? 'savent' : 'sait'} rien</span></p>}
      {cta('Continuer', () => next('moments'), whatHostNeeds(a) || false)}</>; },
    mot: () => { const b = a.birthday, child = isChild(a); return <>{title('Un mot pour les invités ?', 'Tout est facultatif. Tu peux passer.')}
      <label>La tenue ou la couleur <em>si tu veux</em><input id="word" value={b.word} maxLength={160} placeholder={child ? 'Un maillot de foot' : 'Une touche de rouge'} onChange={(e) => setBirthday({ word: e.target.value })} /></label>
      {child && <div className="list"><Row on={b.stay} title="Les parents peuvent rester" onClick={() => setBirthday({ stay: true })} /><Row on={!b.stay} title="On garde les enfants" sub={b.pickup ? `Les parents reviennent à ${readableTime(b.pickup)}.` : 'Les parents les déposent et reviennent les chercher.'} onClick={() => setBirthday({ stay: false })} /></div>}
      <div className="list"><Row box on={b.allergies} title="Demander les allergies" sub="La question apparaît quand un invité répond oui." onClick={() => setBirthday({ allergies: !b.allergies })} /></div>
      {cta('Continuer', () => next('formule'))}</>; },
    parents: () => <>{title('Qui invite ?', 'Les noms des parents, tels qu’on les lira sur l’invitation. Un seul suffit.')}
      {one('parents', 0, 'La maman', 'mother')}
      {one('parents', 1, 'Le papa', 'father')}
      {a.religion === 'MUSLIM'
        ? one('sponsors', 0, <>L’homonyme <em>si tu veux</em></>, 'sponsor')
        : <>{one('sponsors', 0, <>Le parrain <em>si tu veux</em></>, 'sponsor')}{one('sponsors', 1, <>La marraine <em>si tu veux</em></>, 'sponsor2')}</>}
      {cta('Continuer', () => next('moments'), !a.baby.parents.some((p) => p.trim()) && 'Il me faut au moins un parent.')}</>,
    religion: () => <>{title('Quelle cérémonie ?', 'Pour te montrer les bons modèles et les bonnes étapes.')}
      {!note && <><Row box on={a.consent} title="J’accepte que Xew garde cette réponse" sub="Elle peut dire ta religion. Elle sert à préparer ton invitation, et tes invités la devineront en la lisant." onClick={() => put({ consent: !a.consent })} />
        <p className="fine">Tu préfères ne pas le dire ? Prends « {RELIGIONS.OTHER} ». <a href="/confidentialite" target="_blank" rel="noopener">Ce que Xew garde</a></p></>}
      <div className="list">{(Object.keys(RELIGIONS) as Religion[]).map((k) => (
        <Row key={k} on={a.religion === k} title={RELIGIONS[k]} onClick={() => {
          if (!note && !a.consent && needsConsent({ party: a.party, religion: k })) return setSaid(`Coche d’abord la case, ou prends « ${RELIGIONS.OTHER} ».`);
          const same = a.religion === k;
          if (!same) put(changeReligion(a, k));
          // D'autres étapes à choisir : le résumé attendra.
          if (!same) setFixing(false);
          const after = a.party === 'BAPTISM' ? 'parents' : 'moments';
          if (same) next(after); else go(after);
        }} />))}</div>
      {problem}</>,
    moments: () => { const usual = usualFor(a); return <>{title('Quels moments annonces-tu ?', 'Coche tout ce que les invités doivent savoir. Chacun aura son jour, son heure et son lieu.')}
      <div className="list">{usual.map(([name, about]) => <Row key={name} box on={a.moments.some((x) => x.name === name)} title={name} sub={about} onClick={() => put(toggleMoment(a, name))} />)}
        {a.moments.filter((x) => !usual.some(([name]) => name === x.name)).map((x) => <Row key={x.name} box on title={x.name} onClick={() => put(toggleMoment(a, x.name))} />)}</div>
      <form className="add" onSubmit={(e) => { e.preventDefault(); const name = own.trim(); if (name && a.moments.length < 12 && !a.moments.some((x) => x.name.toLowerCase() === name.toLowerCase())) put(toggleMoment(a, name)); setOwn(''); }}>
        <input id="own" aria-label="Un autre moment" value={own} maxLength={40} placeholder="Un autre moment" onChange={(e) => setOwn(e.target.value)} /><button aria-label="Ajouter ce moment"><I n="plus" /></button></form>
      {cta('Continuer', () => { const gap = a.moments.findIndex((x) => !isDone(x, today)); if (fixing && gap >= 0) { setFixing(false); go('quand', gap); } else next('quand'); }, !a.moments.length && 'Coche au moins un moment.')}</>; },
    quand: () => { const before = a.moments[at - 1]; return m ? <>{title(m.name, a.moments.length > 1 ? `Moment ${at + 1} sur ${a.moments.length}` : undefined)}
      <div className="two"><label>Le jour<input id="day" type="date" min={today} value={m.date} onChange={(e) => setM({ date: e.target.value })} /></label><label>L’heure<input id="hour" type="time" value={m.time} onChange={(e) => setM({ time: e.target.value })} /></label></div>
      {m.date ? <p className="day">{longDate(m.date)}{m.time && ` à ${readableTime(m.time)}`}</p> : before?.date ? <button type="button" className="chip" onClick={() => setM({ date: before.date })}>Le même jour, {shortDate(before.date)}</button> : null}
      <label>Le lieu<input id="place" value={m.place} maxLength={120} placeholder="Salle, mosquée, maison, quartier" onChange={(e) => setM({ place: e.target.value })} /></label>
      {before?.place && !m.place && <button type="button" className="chip" onClick={() => setM({ place: before.place, mark: before.mark })}>Au même endroit, {before.place}</button>}
      <label>Un repère <em>si tu veux</em><input id="mark" value={m.mark} maxLength={200} placeholder="En face de la pharmacie" onChange={(e) => setM({ mark: e.target.value })} /></label>
      {a.party === 'BIRTHDAY' && isChild(a) && at === a.moments.length - 1 && <label>Venir chercher les enfants à <em>si tu veux</em><input id="pickup" type="time" value={a.birthday.pickup} onChange={(e) => setBirthday({ pickup: e.target.value })} /></label>}
      {cta('Continuer', () => (at + 1 < a.moments.length && !fixing ? go('quand', at + 1) : next(a.moments.length > 1 ? 'principal' : afterWhen)), whatIsMissing(m, today))}</> : null; },
    principal: () => <>{title('Quel moment compte le plus pour tes invités ?', 'Sa date s’écrit en grand, et le compte à rebours va jusqu’à lui.')}
      <div className="list">{a.moments.map((x, k) => <Row key={x.name} on={k === a.main} title={x.name} sub={x.date ? `${longDate(x.date)}, ${readableTime(x.time)}` : undefined} onClick={() => put({ main: k })} />)}</div>
      {cta('Continuer', () => next(afterWhen))}</>,
    formule: () => <>{title('Qu’est-ce que tu veux ?', 'Tu paies une seule fois.')}
      <div className="list packs">
        <Row on={a.pack === 'SITE'} title="Le site complet" sub="Un lien à partager : compte à rebours, programme, itinéraire, réponses des invités. La vidéo, l’affiche et le PDF sont compris." right={<b>{money(PRICES.SITE)}</b>} onClick={() => put({ pack: 'SITE' })} />
        <Row on={a.pack === 'SOUVENIRS'} title="Le site et les souvenirs" sub="Tout le site, plus l’album : photos et mots des invités, à garder et à télécharger après la fête." right={<b>{money(PRICES.SOUVENIRS)}</b>} onClick={() => put({ pack: 'SOUVENIRS' })} />
        <Row on={a.pack === 'FILES'} title="La vidéo, l’affiche et le PDF" sub="Trois fichiers à télécharger et à partager sur WhatsApp, sans site." right={<b>{money(PRICES.FILES)}</b>} onClick={() => put({ pack: 'FILES' })} />
      </div>
      {cta(sum ? `Continuer avec ${money(sum)}` : 'Continuer', () => { setAgreed(false); next('modele'); }, !sum && 'Choisis une formule.')}</>,
    modele: () => <>{title('Choisis ton modèle', 'Il est déjà rempli avec tes réponses. Ta photo s’ajoutera ensuite.')}
      {!note && <button type="button" className="hear" onClick={() => listen('style')}><I n="ear" />Écouter en wolof</button>}
      <div className="strip" style={{ '--w': `${cardWidth / 2}px` } as React.CSSProperties} ref={strip} onScroll={onSlide}>
        {models.map((x, n) => <div key={x.style} className={n === place ? 'here' : ''} onClick={() => slide(n)}>{Math.abs(n - place) < 3 ? <Poster answers={a} style={x.style} width={cardWidth} /> : <div className="affiche" style={{ width: cardWidth, height: (cardWidth * 16) / 9 }} />}</div>)}
      </div>
      <div className="named"><button type="button" aria-label="Modèle précédent" disabled={place === 0} onClick={() => slide(place - 1)}><I n="back" /></button><div aria-live="polite"><strong>{model.name}</strong><small>{place + 1} sur {models.length}</small></div><button type="button" aria-label="Modèle suivant" disabled={place === models.length - 1} onClick={() => slide(place + 1)}><I n="next" /></button></div>
      <p className="about">{model.about} <a href={`/modeles/${model.style}?ceremonie=${a.religion || 'OTHER'}`} target="_blank" rel="noopener">L’essayer comme un invité</a></p>
      {cta('Je prends celui-là', chosen)}</>,
    numero: () => <>{title(finding.current ? 'Retrouve ta fête' : 'Ton numéro WhatsApp', finding.current ? 'Avec le numéro WhatsApp que tu nous as donné.' : a.birthday.host === 'SURPRISE' && a.party === 'BIRTHDAY' ? `Le tien, jamais celui de la personne fêtée : la surprise serait gâchée.` : 'Pour garder ton invitation et te prévenir quand elle avance.')}
      <button type="button" className="hear" onClick={() => listen('numero')}><I n="ear" />Écouter en wolof</button>
      <Phone id="phone" value={phone} onChange={(t) => { setSaid(''); setPhone(typedPhone(t)); }} />
      <p className="fine"><a href="/confidentialite" target="_blank" rel="noopener">Ce que Xew garde, et comment l’effacer</a></p>
      {cta('Recevoir mon code', () => void sendCode(), !isPhone(phone) && 'Un numéro du Sénégal a 9 chiffres. Depuis un autre pays, commence par +.', false)}</>,
    code: () => <>{title('Le code reçu sur WhatsApp', `Envoyé au ${phone}.`)}
      <label>Code à 4 chiffres<input id="code" className="code" inputMode="numeric" autoComplete="one-time-code" maxLength={4} value={code} onChange={(e) => { setSaid(''); setCode(e.target.value.replace(/\D/g, '')); }} /></label>
      <p className="fine">Rien reçu après une minute ? <button type="button" className="quiet" disabled={busy} onClick={() => void sendCode()}>Renvoyer le code</button></p>
      {cta('Valider', () => void enter(), code.length !== 4 && 'Le code a 4 chiffres.', false)}</>,
    choix: () => <>{title('Quelle fête ?')}
      <div className="list">{choices.map((p) => <Row key={p.id} title={who(fromParty(p)) || 'Sans prénoms'} sub={p.paidXof != null ? 'Payée' : 'Pas encore payée'} onClick={() => void run(async () => { const answer = await open(p.id); if (answer.error !== undefined) return answer.error; show(answer.opened); })} />)}</div>{problem}</>,
    resume: () => { const gone = firstGap(a, today, Boolean(note)); return <>{title(paid ? 'Ce que lisent tes invités' : note ? 'Relis la fiche' : 'Relis bien avant de payer')}
      <div className="sum">
        {a.party === 'WEDDING' ? <button type="button" onClick={() => correct('noms')}><small>Les mariés</small><strong>{a.her.trim()} et {a.him.trim()}</strong><I n="edit" /></button> : a.party === 'BIRTHDAY' ? <>
          <button type="button" onClick={() => correct('heros')}><small>L’anniversaire</small><strong>{heroProof(a)}</strong>{a.birthday.hideAge && <span>L’âge reste secret</span>}<I n="edit" /></button>
          <button type="button" onClick={() => correct('hote')}><small>Qui invite</small><strong>{a.birthday.host === 'SELF' ? who(a) : a.birthday.hosts}</strong>{a.birthday.host === 'SURPRISE' && <span>C’est une surprise{a.birthday.hiddenAt && `, tout le monde caché à ${readableTime(a.birthday.hiddenAt)}`}</span>}<I n="edit" /></button>
          <button type="button" onClick={() => correct('mot')}><small>Pour les invités</small><strong>{a.birthday.word.trim() || 'Pas de mot'}</strong>{(isChild(a) || a.birthday.allergies) && <span>{[isChild(a) && (a.birthday.stay ? 'Les parents peuvent rester' : 'On garde les enfants'), a.birthday.allergies && 'On demande les allergies'].filter(Boolean).join(', ')}</span>}<I n="edit" /></button></> : <>
          <button type="button" onClick={() => correct('bebe')}><small>{{ GIRL: 'Une fille', BOY: 'Un garçon', TWINS: 'Des jumeaux', '': 'Le bébé' }[a.baby.gender]}</small><strong>{a.baby.secret ? 'Prénom gardé secret' : who(a)}</strong><I n="edit" /></button>
          <button type="button" onClick={() => correct('parents')}><small>Les parents</small><strong>{a.baby.parents.filter(Boolean).join(' et ')}</strong>{a.baby.sponsors.some(Boolean) && <span>{a.religion === 'MUSLIM' ? 'Homonyme' : 'Parrain et marraine'} : {a.baby.sponsors.filter(Boolean).join(' et ')}</span>}<I n="edit" /></button></>}
        {a.party !== 'BIRTHDAY' && <button type="button" onClick={() => correct('religion')}><small>Cérémonie</small><strong>{a.religion && RELIGIONS[a.religion]}</strong><I n="edit" /></button>}
        {a.moments.map((x, k) => <button type="button" key={x.name} onClick={() => correct('quand', k)}><small>{x.name}{k === a.main && a.moments.length > 1 ? ', moment principal' : ''}</small><strong>{x.date ? longDate(x.date) : 'Jour à choisir'}{x.time && `, ${readableTime(x.time)}`}</strong><span>{x.place}{x.mark && `, ${x.mark}`}</span><I n="edit" /></button>)}
        <button type="button" onClick={() => correct('moments')}><small>Le programme</small><strong>Ajouter ou enlever un moment</strong><I n="edit" /></button>
        <button type="button" onClick={() => correct('modele')}><small>Modèle</small><strong>{model.name}</strong><I n="edit" /></button>
        {!paid && <button type="button" onClick={() => correct('formule')}><small>Formule</small><strong>{a.pack ? packName(a.pack) : 'À choisir'}</strong><I n="edit" /></button>}</div>
      {!paid && <p className="total"><span>À payer une seule fois</span><b>{money(sum)}</b></p>}
      {!paid && !note && !gone && <Row box on={agreed} title="Les prénoms et les dates sont justes" sub="Je sais que Xew ne rembourse pas après le paiement. La date, l’heure et le lieu restent modifiables gratuitement jusqu’au jour J." onClick={() => { setSaid(''); setAgreed(!agreed); }} />}
      {!paid && !note && <p className="fine"><a href="/conditions" target="_blank" rel="noopener">Lire les conditions de vente</a></p>}
      {party && !note && !paid && <EraseParty party={party} onExpired={askAgain} onErased={erased} />}
      {note ? cta('Envoyer la fiche au client', () => void sendToCustomer()) : paid ? cta('Garder les changements', () => void toPayment()) : cta(gone ? 'Compléter ma fiche' : 'Continuer vers le paiement', () => void toPayment(), !gone && !agreed && 'Coche la case pour confirmer.')}</>; },
    payer: () => <>{title(`Envoie ${money(pay?.page.amountXof ?? sum)} avec Wave`)}
      {pay && <Transfer pay={pay} onChange={paymentChanged} onSent={() => go('attente')} />}</>,
    attente: () => <>{title('On vérifie ton paiement', 'Tu peux fermer cette page. Tu reçois un message WhatsApp dès que c’est confirmé.')}
      <ol className="road"><li className="ok">Tes réponses sont gardées</li><li className="now">Xew vérifie les {money(pay?.page.amountXof ?? sum)}{pay?.page.transfer && <>, <span className="ref">référence {pay.page.transfer.reference}</span></>}</li><li>Tu ajoutes tes photos et la position du lieu</li><li>Ton invitation est prête</li></ol></>,
    photos: () => <>{title(party?.photos.length ? 'Tes photos et le lieu' : 'Paiement reçu. Ajoute tes photos', 'Deux choses et c’est fini. Tu peux aussi les faire plus tard.')}
      {party && <PhotosAndPlace party={party} onChange={setParty} onExpired={askAgain} onDone={() => go('pret')} listen={listen} />}</>,
    pret: () => <>{title(who(a) && !a.baby.secret ? `${who(a)}, c’est prêt` : 'Ton invitation est prête')}
      {party && <ReadyToShare party={party} onChange={(p) => { setParty(p); setA(fromParty(p)); }} onExpired={askAgain} onPhotos={() => go('photos')} onEdit={() => go('resume')} />}
      {party && <EraseParty party={party} onExpired={askAgain} onErased={erased} />}
      <p className="fine"><button type="button" className="quiet" onClick={() => void logout().finally(() => location.assign('/creer'))}>Me déconnecter</button></p></>,
    vocal: () => <>{title('Raconte ta fête', 'En wolof ou en français. Une personne de Xew écoute, remplit ta fiche et te l’envoie sur WhatsApp pour que tu la relises.')}
      <Recorder phone={phone} onPhone={setPhone} onSent={() => go('vocal-envoye')} /></>,
    'vocal-envoye': () => <>{title('Message bien reçu', 'On écoute, on remplit ta fiche, et tu la reçois sur WhatsApp. Tu relis, tu choisis ton modèle, puis tu paies.')}
      <button type="button" className="ghost" onClick={() => go('accueil')}>Revenir à l’accueil</button></>,
    'fiche-envoyee': () => <>{title('La fiche est créée', sent?.told ? `${sent.phone} a reçu le lien sur WhatsApp pour relire, choisir et payer.` : `Le message WhatsApp n’est pas parti. Envoie toi-même le lien à ${sent?.phone}.`)}
      {sent && !sent.told && <button type="button" className="cta" onClick={() => window.open(whatsApp(`Salam, ta fiche Xew est prête. Relis-la, choisis ton modèle, puis paie ici : ${location.origin}/creer?fete=${sent.eventId}`, sent.phone), '_blank', 'noopener')}><I n="send" />Écrire au client</button>}
      <a className="ghost" href="/commandes">Revenir aux commandes</a></>,
  };

  const reached = BAR.indexOf(step);
  const beside = BESIDE.includes(step);
  return (
    <main className={beside ? 'client duo' : step === 'accueil' ? 'client large' : 'client'}>
      <section className={`page ${step}`}>
        {step !== 'accueil' && (
          <header>
            {ARRIVED.includes(step) ? <a href="/creer" aria-label="Xew, accueil"><Brand /></a> : <button type="button" className="back" aria-label="Retour" onClick={back}><I n="back" /></button>}
            {reached >= 0 && <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={BAR.length} aria-valuenow={reached + 1} aria-label="Avancement"><i style={{ width: `${((reached + 1) / BAR.length) * 100}%` }} /></div>}
          </header>
        )}
        {note && step !== 'fiche-envoyee' && <div className="heard"><small>Message de {note.phone}</small><audio src={`/commandes/voix/${note.id}`} controls /></div>}
        {screens[step]()}
      </section>
      {beside && besideWidth > 0 && <aside><Poster answers={a} style={model.style} width={besideWidth} /><p>{model.name}, rempli avec tes réponses</p></aside>}
    </main>
  );
}
