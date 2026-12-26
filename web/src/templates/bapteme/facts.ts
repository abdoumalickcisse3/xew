import type { PublicEvent } from '@/lib/api';
import { invitationFacts, posterFacts } from '../shared/facts';
import { lettersOf } from '../shared/letters';
import type { Theme } from './theme';

const CHILD = { GIRL: ['sa fille', 'leur fille'], BOY: ['son fils', 'leur fils'], TWINS: ['ses jumeaux', 'leurs jumeaux'] } as const;

/** Les mots du baptême. Tant que la famille garde le prénom secret, la fiche publique n'en contient aucun. */
export function babyWords({ names, baby, religion, phase }: Pick<PublicEvent, 'names' | 'baby' | 'religion'> & Partial<Pick<PublicEvent, 'phase'>>) {
  const parents = baby?.parents ?? [], sponsors = baby?.sponsors ?? [];
  const twins = baby?.gender === 'TWINS';
  const hosts = parents.join(' et ');
  const many = parents.length > 1;
  const named = names.length > 0;
  const child = CHILD[baby?.gender ?? 'GIRL'][many ? 1 : 0];
  const of = named ? 'au baptême de' : baby ? `au baptême de ${child}` : 'à un baptême';
  return {
    named, hosts,
    /** Une ligne par prénom, ou la promesse du prénom à venir. */
    lines: named ? names.map((n, i) => (i > 0 ? `& ${n}` : n)) : phase === 'AFTER' ? ['Notre bébé'] : twins ? ['Deux prénoms', 'seront donnés'] : ['Un prénom', 'sera donné'],
    title: named ? names.join(' & ') : 'Un prénom sera donné',
    invite: hosts ? `vous invite${many ? 'nt' : ''} ${of}` : `Vous êtes invités ${of}`,
    sponsors: sponsors.length > 0 ? {
      label: religion === 'MUSLIM' ? (sponsors.length > 1 ? 'Homonymes' : 'Homonyme') : sponsors.length > 1 ? 'Parrain et marraine' : 'Parrain ou marraine',
      names: sponsors.join(' et '),
    } : undefined,
    /** Pour l'agenda, le lien partagé et le titre du PDF. */
    event: named ? `Baptême de ${names.join(' & ')}` : hosts ? `Baptême chez ${hosts}` : 'Baptême',
  };
}

export const baptismFacts = (event: PublicEvent) => ({ ...invitationFacts(event), ...babyWords(event) });
export const baptismPosterFacts = (event: PublicEvent) => ({ ...posterFacts(event), ...babyWords(event) });

/** La taille du prénom dans une place donnée. Deux lignes s'empilent toujours : jumeaux, ou prénom à venir. */
export function nameFit(lines: string[], theme: Theme, room: { width: number; height: number }, largest: number) {
  const { widest } = lettersOf(lines, theme.font);
  return Math.min(largest * theme.grow, room.width / widest, (room.height * theme.grow) / (lines.length * 1.12));
}
