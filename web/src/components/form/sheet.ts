import type { components } from '@/types/api-schema';

type Schemas = components['schemas'];
type Sheet = Schemas['EventDetails'];
type Saved = Schemas['EventResponse'];
export type Religion = NonNullable<Sheet['religion']>;
export type Party = 'WEDDING' | 'BAPTISM';
export type Gender = NonNullable<Sheet['baby']>['gender'];
export type Style = NonNullable<Sheet['style']>;
export type File = 'VIDEO' | 'POSTER' | 'GUEST_PDF';
export type Pack = 'SITE' | 'SOUVENIRS' | 'FILES';
export type Moment = { name: string; date: string; time: string; place: string; mark: string };

/** Ce que le client a répondu, tel que le formulaire le garde. */
/** Le bébé d'un baptême. Les paires ont deux cases : jumeaux, maman et papa, parrain et marraine. */
export type Baby = { gender: Gender | ''; secret: boolean; names: Pair; parents: Pair; sponsors: Pair };
type Pair = readonly [string, string];
export type Answers = { party: Party; her: string; him: string; baby: Baby; religion: Religion | ''; moments: Moment[]; main: number; pack: Pack | ''; style: Style };
const NOBODY: Pair = ['', ''];
export const EMPTY: Answers = { party: 'WEDDING', her: '', him: '', baby: { gender: '', secret: false, names: NOBODY, parents: NOBODY, sponsors: NOBODY }, religion: '', moments: [], main: 0, pack: '', style: 'BISMILLAH_OR' };

type Model = { style: Style; name: string; about: string; muslim?: boolean };
/** Les modèles proposés pour chaque sorte de fête. Un modèle nettement musulman n'est pas montré pour une fête chrétienne. */
export const MODELS: Record<Party, Model[]> = { WEDDING: [
  { style: 'BISMILLAH_OR', name: 'Ivoire et or', about: 'Papier ivoire et dorures, le plus classique.' },
  { style: 'PORTES_BORDEAUX', name: 'Portes bordeaux', about: 'Deux portes sculptées s’ouvrent, la date se gratte.' },
  { style: 'ENVELOPPE_LUMIERE', name: 'Enveloppe de lumière', about: 'La lumière sort d’une enveloppe à sceau de cire.' },
  { style: 'NOEUD_EMERAUDE', name: 'Nœud d’émeraude', about: 'Un écrin de soie verte et son nœud de satin.' },
  { style: 'PORTAIL_BOUGAINVILLIERS', name: 'Portail aux bougainvilliers', about: 'Un mur de Gorée, un portail et ses fleurs.' },
  { style: 'COFFRET_NACRE', name: 'Coffret', about: 'Un coffret de nacre s’ouvre sur les alliances.' },
  { style: 'NUIT_LANTERNES', name: 'Nuit des lanternes', about: 'Les lanternes s’allument au clair de lune.', muslim: true },
  { style: 'MOUCHARABIEH', name: 'Moucharabieh', about: 'Des portes de cèdre s’ouvrent sur une cour.', muslim: true },
  { style: 'MANUSCRIT_ENLUMINE', name: 'Manuscrit enluminé', about: 'Un livre ancien, bleu, or et vermillon.', muslim: true },
], BAPTISM: [
  { style: 'TROUSSEAU_BRODE', name: 'Trousseau brodé', about: 'Le prénom est brodé sur la couverture du bébé.' },
  { style: 'MAINS_FAMILLE', name: 'Mains de la famille', about: 'La main du bébé dans celles de ses parents.' },
  { style: 'PORTRAIT_FLEURI', name: 'Portrait fleuri', about: 'La photo du bébé dans une arche de roses et d’hibiscus.' },
  { style: 'BRODERIE_BAZIN', name: 'Broderie sur bazin', about: 'Un bazin blanc brodé d’or et de bleu.' },
  { style: 'LETTRE_DENTELLE', name: 'Lettre en dentelle', about: 'Une carte sort de son enveloppe bordée de dentelle.' },
  { style: 'GRAND_NOEUD', name: 'Grand nœud', about: 'Un ruban de satin rose qui se dénoue.' },
  { style: 'NUAGES_RELIEF', name: 'Nuages en relief', about: 'Des nuages sculptés, une lune et des étoiles dorées.' },
] };
export const ALL_MODELS = Object.values(MODELS).flat();
export const partyOf = (style: Style): Party => (MODELS.BAPTISM.some((m) => m.style === style) ? 'BAPTISM' : 'WEDDING');
/** Les styles qui ne sont que des couleurs prennent le premier modèle de la fête. */
export const modelOf = (style?: string | null, party: Party = 'WEDDING') => ALL_MODELS.find((m) => m.style === style) ?? MODELS[party][0]!;

export function modelsFor({ party, religion }: Pick<Answers, 'party' | 'religion'>) {
  const models = MODELS[party];
  if (religion === 'CHRISTIAN') return models.filter((m) => !m.muslim);
  return religion === 'MUSLIM' ? [...models.filter((m) => m.muslim), ...models.filter((m) => !m.muslim)] : models;
}

export const RELIGIONS: Record<Religion, string> = { MUSLIM: 'Musulmane', CHRISTIAN: 'Chrétienne', OTHER: 'Civile ou autre' };

const ANY_TIME = ['Any time', 'la fête traditionnelle, souvent la veille'] as const;
const PARTY = ['Réception', 'le soir, avec les invités'] as const;
/** Les moments les plus courants, dans l'ordre où ils se vivent. */
const NAMING = ['Cérémonie du prénom', 'le matin, la prière et le laax'] as const;
type Usual = Record<Religion, readonly (readonly [name: string, about: string])[]>;
export const USUAL: Record<Party, Usual> = { WEDDING: {
  MUSLIM: [ANY_TIME, ['Henné', 'entre femmes, avant le mariage'], ['Takk', 'à la mosquée'], PARTY, ['Céet', 'l’arrivée chez le mari']],
  CHRISTIAN: [ANY_TIME, ['Mairie', 'le mariage civil'], ['Messe', 'à l’église'], PARTY],
  OTHER: [ANY_TIME, ['Mairie', 'le mariage civil'], ['Cérémonie', 'l’union'], PARTY],
}, BAPTISM: {
  MUSLIM: [NAMING, ['Déjeuner', 'vers 14 heures'], ['Après-midi des femmes', 'chants, danses et sabar'], ['Cadeaux entre familles', 'en fin d’après-midi']],
  CHRISTIAN: [['Messe de baptême', 'à l’église'], ['Repas', 'en famille et entre amis']],
  OTHER: [['Cérémonie du prénom', 'entourés des proches'], ['Repas', 'en famille et entre amis']],
} };
export const usualFor = ({ party, religion }: Pick<Answers, 'party' | 'religion'>) => USUAL[party][religion || 'OTHER'];
/** Le moment qui compte le plus, si la personne n'en choisit pas un autre : la réception d'un mariage, la cérémonie d'un baptême. */
const chief = (party: Party, moments: Moment[]) => (party === 'WEDDING' ? Math.max(0, moments.findIndex((m) => m.name === PARTY[0])) : 0);

const FILES: Record<File, string> = { VIDEO: 'la vidéo', POSTER: 'l’affiche', GUEST_PDF: 'l’invitation en PDF' };
const ALL_FILES = Object.keys(FILES) as File[];

/** Les prix du serveur, pour les montrer sans attendre. C'est toujours lui qui décide au moment de payer. */
export const PRICES: Record<Pack, number> = { FILES: 5_000, SITE: 10_000, SOUVENIRS: 15_000 };
export const priceOf = ({ pack }: Pick<Answers, 'pack'>) => (pack ? PRICES[pack] : 0);
export const money = (amount: number) => `${String(amount).replace(/(\d)(?=(\d{3})+$)/g, '$1\u202f')}\u00a0F`;

/** Une fête créée dans l'application peut n'avoir qu'une partie des fichiers. */
export function packName(pack: Pack, files: string[] = ALL_FILES) {
  if (pack !== 'FILES') return pack === 'SITE' ? 'Le site complet' : 'Le site et les souvenirs';
  const names = ALL_FILES.filter((f) => files.includes(f)).map((f) => FILES[f]).join(', ').replace(/, ([^,]*)$/, ' et $1');
  return names.charAt(0).toUpperCase() + names.slice(1);
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
export const couple = ({ her, him }: Pick<Answers, 'her' | 'him'>) => [firstName(her), firstName(him)].filter(Boolean).join(' & ');


export const twins = ({ baby }: Pick<Answers, 'baby'>) => baby.gender === 'TWINS';
const filled = (pair: Pair) => pair.map((n) => n.trim()).filter(Boolean);
export const babyNames = (a: Pick<Answers, 'baby'>) => filled(a.baby.names).slice(0, twins(a) ? 2 : 1);
/** Pour qui est la fête, en quelques mots. Vide tant qu'on ne le sait pas. */
export function who(a: Answers) {
  if (a.party === 'WEDDING') return couple(a);
  const names = a.baby.secret ? [] : babyNames(a), parent = filled(a.baby.parents)[0];
  return names.join(' & ') || (a.baby.secret && parent ? `Le bébé ${/^[aeiouyhéèêîô]/i.test(parent) ? 'd’' : 'de '}${firstName(parent)}` : '');
}

/** Changer de sorte de fête repart des étapes et des modèles de celle-ci. */
export const changeParty = (a: Answers, party: Party): Partial<Answers> => (a.party === party ? {} : { party, moments: [], main: 0, style: MODELS[party][0]!.style });

/** Coche ou décoche un moment. Le programme garde l'ordre des étapes, et la réception compte le plus par défaut. */
export function toggleMoment({ party, moments, religion }: Answers, name: string): Pick<Answers, 'moments' | 'main'> {
  const order = usualFor({ party, religion }).map(([n]) => n);
  const rank = (m: Moment) => (order.includes(m.name) ? order.indexOf(m.name) : order.length);
  const next = moments.some((m) => m.name === name) ? moments.filter((m) => m.name !== name) : [...moments, { name, date: '', time: '', place: '', mark: '' }];
  next.sort((a, b) => rank(a) - rank(b));
  return { moments: next, main: chief(party, next) };
}

/** Changer de cérémonie garde les moments qui existent dans les deux. */
export function changeReligion(answers: Answers, religion: Religion): Pick<Answers, 'religion' | 'moments' | 'main' | 'style'> {
  const names = USUAL[answers.party][religion].map(([n]) => n);
  const moments = answers.religion ? answers.moments.filter((m) => names.includes(m.name)) : answers.moments;
  const style = modelsFor({ party: answers.party, religion }).some((m) => m.style === answers.style) ? answers.style : MODELS[answers.party][0]!.style;
  return { religion, moments, main: chief(answers.party, moments), style };
}

export const isDone = (m: Moment, today: string) => Boolean(m.date && m.time && m.place.trim()) && m.date >= today;
/** Ce qui manque à un moment, dit en français. Vide quand tout est là. */
export function whatIsMissing(m: Moment, today: string) {
  if (m.date && m.date < today) return 'Cette date est déjà passée.';
  const missing = [!m.date && 'le jour', !m.time && 'l’heure', !m.place.trim() && 'le lieu'].filter(Boolean) as string[];
  return missing.length ? `Il manque ${missing.join(', ').replace(/, ([^,]*)$/, ' et $1')}.` : '';
}

/** Ce qui manque au bébé. Un prénom secret attend la cérémonie. */
export function whatBabyNeeds(a: Pick<Answers, 'baby'>) {
  if (!a.baby.gender) return 'Dis-moi si c’est une fille, un garçon ou des jumeaux.';
  if (a.baby.secret || babyNames(a).length === (twins(a) ? 2 : 1)) return '';
  return twins(a) ? 'Il me faut les deux prénoms, ou choisis de les garder secrets.' : 'Écris le prénom, ou choisis de le garder secret.';
}

/** Le premier écran qui n'a pas encore sa réponse, ou rien si la fiche est prête à être relue. */
export function firstGap(a: Answers, today: string): { step: 'noms' | 'bebe' | 'parents' | 'religion' | 'moments' | 'quand' | 'formule'; at: number } | undefined {
  if (a.party === 'WEDDING' ? !firstName(a.her) || !firstName(a.him) : whatBabyNeeds(a)) return { step: a.party === 'WEDDING' ? 'noms' : 'bebe', at: 0 };
  if (!a.religion) return { step: 'religion', at: 0 };
  if (a.party === 'BAPTISM' && !filled(a.baby.parents).length) return { step: 'parents', at: 0 };
  if (!a.moments.length) return { step: 'moments', at: 0 };
  const at = a.moments.findIndex((m) => !isDone(m, today));
  if (at >= 0) return { step: 'quand', at };
  return priceOf(a) ? undefined : { step: 'formule', at: 0 };
}

/** La fiche du serveur. `before` garde ce que le formulaire ne montre pas : position, histoire, tenue. Une formule payée ne bouge plus. */
export function toSheet(a: Answers, before?: Sheet, paid = false): Sheet {
  const site = a.pack !== 'FILES';
  return {
    ...before,
    type: a.party,
    religion: a.religion || 'OTHER',
    ...(a.party === 'WEDDING' ? { names: [a.her.trim(), a.him.trim()], baby: undefined } : {
      names: a.baby.secret ? [] : babyNames(a),
      baby: { gender: a.baby.gender || 'GIRL', secret: a.baby.secret, parents: filled(a.baby.parents), sponsors: filled(a.baby.sponsors) },
    }),
    moments: a.moments.map((m, i) => ({ name: m.name, main: i === a.main, date: m.date, time: m.time, place: m.place.trim(), landmark: m.mark.trim() || undefined })),
    deliverables: paid && before?.deliverables ? before.deliverables : site ? ['SITE'] : ALL_FILES,
    memories: paid && before?.memories ? before.memories : a.pack === 'SOUVENIRS' ? ['BEFORE', 'DURING', 'AFTER'] : [],
    style: a.style,
  };
}

export function fromParty({ details: d }: Pick<Saved, 'details'>): Answers {
  const deliverables = d.deliverables ?? [], moments = d.moments ?? [];
  const site = deliverables.includes('SITE');
  const party = d.type === 'BAPTISM' ? 'BAPTISM' : 'WEDDING';
  const pair = (names: string[] = []): Pair => [names[0] ?? '', names[1] ?? ''];
  const [her, him] = party === 'WEDDING' ? pair(d.names) : NOBODY;
  return {
    party, her, him,
    baby: party === 'BAPTISM' ? { gender: d.baby?.gender ?? '', secret: d.baby?.secret ?? false, names: pair(d.names), parents: pair(d.baby?.parents), sponsors: pair(d.baby?.sponsors) } : EMPTY.baby,
    religion: d.religion ?? '',
    moments: moments.map((m) => ({ name: m.name, date: m.date ?? '', time: m.time ?? '', place: m.place ?? '', mark: m.landmark ?? '' })),
    main: Math.max(0, moments.findIndex((m) => m.main)),
    pack: site ? (d.memories?.length ? 'SOUVENIRS' : 'SITE') : deliverables.length ? 'FILES' : '',
    style: d.style ?? MODELS[party][0]!.style,
  };
}

/** Un numéro du Sénégal a 9 chiffres ; un proche à l'étranger écrit le sien avec le +. */
export const isPhone = (phone: string) => (phone.trim().startsWith('+') ? phone.replace(/\D/g, '').length >= 8 : phone.replace(/\D/g, '').length === 9);
export const typedPhone = (value: string) => `${value.trimStart().startsWith('+') ? '+' : ''}${value.replace(/[^\d ]/g, '')}`.slice(0, 18);
