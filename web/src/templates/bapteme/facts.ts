import type { PublicEvent } from '@/lib/api';
import type { Words } from '../tableau/facts';

const CHILD = { GIRL: ['sa fille', 'leur fille'], BOY: ['son fils', 'leur fils'], TWINS: ['ses jumeaux', 'leurs jumeaux'] } as const;

/** Les mots du baptême. Tant que la famille garde le prénom secret, la fiche publique n'en contient aucun. */
export function babyWords({ names, baby, religion, phase }: Pick<PublicEvent, 'names' | 'baby' | 'religion'> & Partial<Pick<PublicEvent, 'phase'>>): Words {
  const parents = baby?.parents ?? [], sponsors = baby?.sponsors ?? [];
  const twins = baby?.gender === 'TWINS';
  const hosts = parents.join(' et ');
  const many = parents.length > 1;
  const named = names.length > 0;
  const child = CHILD[baby?.gender ?? 'GIRL'][many ? 1 : 0];
  const of = named ? 'au baptême de' : baby ? `au baptême de ${child}` : 'à un baptême';
  const invite = hosts ? `vous invite${many ? 'nt' : ''} ${of}` : `Vous êtes invités ${of}`;
  const title = named ? names.join(' & ') : 'Un prénom sera donné';
  return {
    named, hosts, title, invite, headline: title,
    /** Une ligne par prénom, ou la promesse du prénom à venir. */
    lines: named ? names.map((n, i) => (i > 0 ? `& ${n}` : n)) : phase === 'AFTER' ? ['Notre bébé'] : twins ? ['Deux prénoms', 'seront donnés'] : ['Un prénom', 'sera donné'],
    note: sponsors.length > 0 ? {
      label: religion === 'MUSLIM' ? (sponsors.length > 1 ? 'Homonymes' : 'Homonyme') : sponsors.length > 1 ? 'Parrain et marraine' : 'Parrain ou marraine',
      text: sponsors.join(' et '),
    } : undefined,
    event: named ? `Baptême de ${names.join(' & ')}` : hosts ? `Baptême chez ${hosts}` : 'Baptême',
    card: `${hosts ? `vous invite${many ? 'nt' : ''}` : 'Vous êtes invités'} à un baptême`,
    spoken: named ? `${invite} ${title}` : invite,
    photos: ['Ses premiers jours', 'Nos photos'],
    closing: 'Vous nous ferez honneur',
    wish: 'Vos prières et votre présence sont le plus beau des cadeaux.',
    thanks: 'Sa famille vous remercie de tout cœur',
    sign: hosts || title,
  };
}
