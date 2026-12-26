import type { components } from '@/types/api-schema';

type Schemas = components['schemas'];
type Sheet = Schemas['EventDetails'];
type Party = Schemas['EventResponse'];
export type Religion = NonNullable<Sheet['religion']>;
export type Style = NonNullable<Sheet['style']>;
export type File = 'VIDEO' | 'POSTER' | 'GUEST_PDF';
export type Pack = 'SITE' | 'SOUVENIRS' | 'FILES';
export type Moment = { name: string; date: string; time: string; place: string; mark: string };

/** Ce que le client a répondu, tel que le formulaire le garde. */
export type Answers = { her: string; him: string; religion: Religion | ''; moments: Moment[]; main: number; pack: Pack | ''; files: File[]; style: Style };
export const EMPTY: Answers = { her: '', him: '', religion: '', moments: [], main: 0, pack: '', files: [], style: 'BISMILLAH_OR' };

/** Les modèles proposés. Un modèle nettement musulman n'est pas montré pour un mariage chrétien. */
export const MODELS: { style: Style; name: string; about: string; muslim?: boolean }[] = [
  { style: 'BISMILLAH_OR', name: 'Ivoire et or', about: 'Papier ivoire et dorures, le plus classique.' },
  { style: 'PORTES_BORDEAUX', name: 'Portes bordeaux', about: 'Deux portes sculptées s’ouvrent, la date se gratte.' },
  { style: 'ENVELOPPE_LUMIERE', name: 'Enveloppe de lumière', about: 'La lumière sort d’une enveloppe à sceau de cire.' },
  { style: 'NOEUD_EMERAUDE', name: 'Nœud d’émeraude', about: 'Un écrin de soie verte et son nœud de satin.' },
  { style: 'PORTAIL_BOUGAINVILLIERS', name: 'Portail aux bougainvilliers', about: 'Un mur de Gorée, un portail et ses fleurs.' },
  { style: 'COFFRET_NACRE', name: 'Coffret', about: 'Un coffret de nacre s’ouvre sur les alliances.' },
  { style: 'NUIT_LANTERNES', name: 'Nuit des lanternes', about: 'Les lanternes s’allument au clair de lune.', muslim: true },
  { style: 'MOUCHARABIEH', name: 'Moucharabieh', about: 'Des portes de cèdre s’ouvrent sur une cour.', muslim: true },
  { style: 'MANUSCRIT_ENLUMINE', name: 'Manuscrit enluminé', about: 'Un livre ancien, bleu, or et vermillon.', muslim: true },
];
/** Les styles qui ne sont que des couleurs prennent « Ivoire et or ». */
export const modelOf = (style?: string | null) => MODELS.find((m) => m.style === style) ?? MODELS[0]!;

export function modelsFor(religion: Answers['religion']) {
  if (religion === 'CHRISTIAN') return MODELS.filter((m) => !m.muslim);
  return religion === 'MUSLIM' ? [...MODELS.filter((m) => m.muslim), ...MODELS.filter((m) => !m.muslim)] : MODELS;
}

export const RELIGIONS: Record<Religion, string> = { MUSLIM: 'Musulmane', CHRISTIAN: 'Chrétienne', OTHER: 'Civile ou autre' };

const ANY_TIME = ['Any time', 'la fête traditionnelle, souvent la veille'] as const;
const PARTY = ['Réception', 'le soir, avec les invités'] as const;
/** Les moments les plus courants, dans l'ordre où ils se vivent. */
export const USUAL: Record<Religion, readonly (readonly [name: string, about: string])[]> = {
  MUSLIM: [ANY_TIME, ['Henné', 'entre femmes, avant le mariage'], ['Takk', 'à la mosquée'], PARTY, ['Céet', 'l’arrivée chez le mari']],
  CHRISTIAN: [ANY_TIME, ['Mairie', 'le mariage civil'], ['Messe', 'à l’église'], PARTY],
  OTHER: [ANY_TIME, ['Mairie', 'le mariage civil'], ['Cérémonie', 'l’union'], PARTY],
};
export const usualFor = (religion: Answers['religion']) => USUAL[religion || 'OTHER'];

export const FILES: { kind: File; name: string; about: string }[] = [
  { kind: 'VIDEO', name: 'La vidéo d’annonce', about: 'à mettre en statut' },
  { kind: 'POSTER', name: 'L’affiche', about: 'pour WhatsApp ou l’imprimeur' },
  { kind: 'GUEST_PDF', name: 'L’invitation en PDF', about: 'à envoyer à chaque invité' },
];

/** Les prix du serveur, pour les montrer sans attendre. C'est toujours lui qui décide au moment de payer. */
export const PRICES = { SITE: 60_000, SOUVENIRS: 75_000, FILES: [0, 15_000, 25_000, 35_000] } as const;
export const priceOf = ({ pack, files }: Pick<Answers, 'pack' | 'files'>) => (pack === 'FILES' ? PRICES.FILES[files.length]! : pack ? PRICES[pack] : 0);
export const money = (amount: number) => `${String(amount).replace(/(\d)(?=(\d{3})+$)/g, '$1\u202f')}\u00a0F`;

export function packName({ pack, files }: Pick<Answers, 'pack' | 'files'>) {
  if (pack !== 'FILES') return pack === 'SITE' ? 'Le site complet' : 'Le site et les souvenirs';
  const names = FILES.filter((f) => files.includes(f.kind)).map((f) => f.name);
  return names.map((n, i) => (i ? n.charAt(0).toLowerCase() + n.slice(1) : n)).join(', ');
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
export const couple = ({ her, him }: Pick<Answers, 'her' | 'him'>) => [firstName(her), firstName(him)].filter(Boolean).join(' & ');

/** Coche ou décoche un moment. Le programme garde l'ordre des étapes, et la réception compte le plus par défaut. */
export function toggleMoment({ moments, religion }: Answers, name: string): Pick<Answers, 'moments' | 'main'> {
  const order = usualFor(religion).map(([n]) => n);
  const rank = (m: Moment) => (order.includes(m.name) ? order.indexOf(m.name) : order.length);
  const next = moments.some((m) => m.name === name) ? moments.filter((m) => m.name !== name) : [...moments, { name, date: '', time: '', place: '', mark: '' }];
  next.sort((a, b) => rank(a) - rank(b));
  return { moments: next, main: Math.max(0, next.findIndex((m) => m.name === PARTY[0])) };
}

/** Changer de cérémonie garde les moments qui existent dans les deux. */
export function changeReligion(answers: Answers, religion: Religion): Pick<Answers, 'religion' | 'moments' | 'main' | 'style'> {
  const names = USUAL[religion].map(([n]) => n);
  const moments = answers.religion ? answers.moments.filter((m) => names.includes(m.name)) : answers.moments;
  const style = modelsFor(religion).some((m) => m.style === answers.style) ? answers.style : EMPTY.style;
  return { religion, moments, main: Math.max(0, moments.findIndex((m) => m.name === PARTY[0])), style };
}

export const isDone = (m: Moment, today: string) => Boolean(m.date && m.time && m.place.trim()) && m.date >= today;
/** Ce qui manque à un moment, dit en français. Vide quand tout est là. */
export function whatIsMissing(m: Moment, today: string) {
  if (m.date && m.date < today) return 'Cette date est déjà passée.';
  const missing = [!m.date && 'le jour', !m.time && 'l’heure', !m.place.trim() && 'le lieu'].filter(Boolean) as string[];
  return missing.length ? `Il manque ${missing.join(', ').replace(/, ([^,]*)$/, ' et $1')}.` : '';
}

/** Le premier écran qui n'a pas encore sa réponse, ou rien si la fiche est prête à être relue. */
export function firstGap(a: Answers, today: string): { step: 'noms' | 'religion' | 'moments' | 'quand' | 'formule'; at: number } | undefined {
  if (!firstName(a.her) || !firstName(a.him)) return { step: 'noms', at: 0 };
  if (!a.religion) return { step: 'religion', at: 0 };
  if (!a.moments.length) return { step: 'moments', at: 0 };
  const at = a.moments.findIndex((m) => !isDone(m, today));
  if (at >= 0) return { step: 'quand', at };
  return priceOf(a) ? undefined : { step: 'formule', at: 0 };
}

/** La fiche du serveur. `before` garde ce que le formulaire ne montre pas : position, histoire, tenue. */
export function toSheet(a: Answers, before?: Sheet): Sheet {
  const site = a.pack !== 'FILES';
  return {
    ...before,
    type: 'WEDDING',
    religion: a.religion || 'OTHER',
    names: [a.her.trim(), a.him.trim()],
    moments: a.moments.map((m, i) => ({ name: m.name, main: i === a.main, date: m.date, time: m.time, place: m.place.trim(), landmark: m.mark.trim() || undefined })),
    deliverables: site ? ['SITE'] : a.files,
    memories: a.pack === 'SOUVENIRS' ? ['BEFORE', 'DURING', 'AFTER'] : [],
    style: a.style,
  };
}

export function fromParty({ details: d }: Pick<Party, 'details'>): Answers {
  const deliverables = d.deliverables ?? [], moments = d.moments ?? [];
  const site = deliverables.includes('SITE');
  return {
    her: d.names?.[0] ?? '',
    him: d.names?.[1] ?? '',
    religion: d.religion ?? '',
    moments: moments.map((m) => ({ name: m.name, date: m.date ?? '', time: m.time ?? '', place: m.place ?? '', mark: m.landmark ?? '' })),
    main: Math.max(0, moments.findIndex((m) => m.main)),
    pack: site ? (d.memories?.length ? 'SOUVENIRS' : 'SITE') : deliverables.length ? 'FILES' : '',
    files: site ? [] : FILES.map((f) => f.kind).filter((k) => deliverables.includes(k)),
    style: d.style ?? EMPTY.style,
  };
}

/** Un numéro du Sénégal a 9 chiffres ; un proche à l'étranger écrit le sien avec le +. */
export const isPhone = (phone: string) => (phone.trim().startsWith('+') ? phone.replace(/\D/g, '').length >= 8 : phone.replace(/\D/g, '').length === 9);
export const typedPhone = (value: string) => `${value.trimStart().startsWith('+') ? '+' : ''}${value.replace(/[^\d ]/g, '')}`.slice(0, 18);
