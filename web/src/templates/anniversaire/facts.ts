import type { PublicEvent } from '@/lib/api';
import { readableTime } from '@/lib/dates';
import type { Words } from '../tableau/facts';

const list = (names: string[]) => names.join(', ').replace(/, ([^,]*)$/, ' et $1');
/** « de Modou », mais « d’Awa ». */
export const of = (name: string) => (/^[aeiouœæ]/i.test(name.normalize('NFD')) ? `d’${name}` : `de ${name}`);
export const years = (age: number) => `${age}\u00a0${age > 1 ? 'ans' : 'an'}`;

/** Les mots d'un anniversaire. L'âge caché n'est même pas dans la fiche publique : « son anniversaire » suffit. */
export function birthdayWords({ names, birthday, phase = 'BEFORE' }: Pick<PublicEvent, 'names' | 'birthday'> & Partial<Pick<PublicEvent, 'phase'>>): Words {
  const { host = 'SELF', hosts: people = [], age: given, hideAge, hiddenAt } = birthday ?? {};
  const age = hideAge ? undefined : (given ?? undefined);
  const twins = names.length > 1;
  const title = names.join(' & '), said = list(names);
  // Les proches écrivent parfois leurs prénoms dans une seule case : « Bineta et Cheikh ».
  const hosts = host === 'SELF' ? '' : list(people), many = / et |&|,/.test(hosts);
  const surprise = host === 'SURPRISE' && phase !== 'AFTER';
  const own = twins ? 'leur' : 'son';
  const party = age === undefined ? `à ${own} anniversaire` : age === 1 ? `à ${own} premier anniversaire` : `à ${twins ? 'leurs' : 'ses'} ${years(age)}`;
  const about = age === undefined ? 'à l’anniversaire' : age === 1 ? 'au premier anniversaire' : `aux ${years(age)}`;
  const asks = `vous invite${many ? 'nt' : ''}`;
  const invite = hosts ? `${asks} ${about} de` : '';
  const self = `vous invite${twins ? 'nt' : ''} ${party}`;
  const call = hosts ? `${hosts} ${asks} ${about} ${of(said)}` : `${said} ${self}`;
  const note = surprise ? `Chut, c’est une surprise${hiddenAt ? ` : tout le monde caché à ${readableTime(hiddenAt)}` : ''}` : hosts ? undefined : self;
  return {
    named: true, lines: names.map((n, i) => (i > 0 ? `& ${n}` : n)), title, hosts, invite, number: age,
    note: note ? { text: note } : undefined,
    headline: surprise ? `Chut, ${said} ne ${twins ? 'savent' : 'sait'} rien` : age === undefined ? `${said} fête${twins ? 'nt' : ''} ${own} anniversaire` : `${said} ${twins ? 'ont' : 'a'} ${years(age)}, ça se fête`,
    event: `Anniversaire ${host === 'SURPRISE' ? 'surprise ' : ''}${of(said)}`,
    card: hosts ? `${asks} à un anniversaire` : `Vous êtes invités à l’anniversaire ${of(said)}`,
    spoken: call,
    photos: ['En images', 'Nos souvenirs'],
    closing: 'On compte sur vous',
    wish: surprise ? 'Gardez bien le secret jusqu’au grand jour.' : 'Votre présence est le plus beau des cadeaux.',
    thanks: 'Merci de tout cœur',
    sign: hosts || title,
  };
}

/** Ce que les invités doivent savoir avant de venir. Les parents d'abord, quand c'est la fête d'un enfant. */
export function goodToKnow({ names, birthday }: Pick<PublicEvent, 'names' | 'birthday'>) {
  if (!birthday) return [];
  const { host, hiddenAt, word, child, parentsStay, pickup } = birthday;
  const said = list(names), many = names.length > 1;
  return [
    host === 'SURPRISE' && { title: 'Gardez le secret', text: `${said} ne ${many ? 'savent' : 'sait'} rien. Pas un mot avant le jour J.${hiddenAt ? ` Tout le monde caché à ${readableTime(hiddenAt)}.` : ''}` },
    word && { title: 'Un mot pour vous', text: word },
    child && { title: parentsStay ? 'Les parents peuvent rester' : 'On garde les enfants', text: pickup ? `Vous pouvez venir les chercher à ${readableTime(pickup)}.` : parentsStay ? 'Il y aura de la place pour vous aussi.' : 'Déposez-les, on s’occupe de tout.' },
  ].filter((x) => x !== false && x !== undefined && x !== '');
}
