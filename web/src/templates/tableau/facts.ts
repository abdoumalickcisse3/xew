import type { PublicEvent } from '@/lib/api';
import { birthdayWords } from '../anniversaire/facts';
import { babyWords } from '../bapteme/facts';
import { invitationFacts, posterFacts } from '../shared/facts';
import { lettersOf } from '../shared/letters';
import type { Theme } from './theme';

/** Ce qu'une fête fait dire à son invitation. Chaque sorte de fête écrit les siens, le gabarit les pose au même endroit. */
export type Words = {
  /** Faux tant que le prénom est gardé secret. */
  named: boolean;
  /** Une ligne par prénom. */
  lines: string[];
  title: string;
  /** Au-dessus du prénom : ceux qui invitent, puis leur invitation. */
  hosts: string;
  invite: string;
  /** Sous le prénom. */
  note?: { label?: string; text: string };
  /** L'âge, quand il se dit, et le titre d'un journal. */
  number?: number;
  headline: string;
  /** Sur la scène encore fermée, et ce qu'en lit un lecteur d'écran. */
  card: string;
  spoken: string;
  /** Pour l'agenda, le lien partagé et le titre du PDF. */
  event: string;
  photos: readonly [small: string, title: string];
  /** Le dernier mot, puis la phrase qui le suit. */
  closing: string;
  wish: string;
  thanks: string;
  sign: string;
};

type Told = Pick<PublicEvent, 'type' | 'names' | 'baby' | 'birthday' | 'religion'> & Partial<Pick<PublicEvent, 'phase'>>;
export const wordsOf = (event: Told): Words => (event.type === 'BIRTHDAY' ? birthdayWords(event) : babyWords(event));

export const siteFacts = (event: PublicEvent) => ({ ...invitationFacts(event), ...wordsOf(event) });
export const paperFacts = (event: PublicEvent) => ({ ...posterFacts(event), ...wordsOf(event) });

/** Les prénoms comme le modèle les écrit : en capitales au dos d'un maillot. */
export const written = (lines: string[], theme: Theme) => (theme.layout === 'shirt' ? lines.map((l) => l.toLocaleUpperCase('fr')) : lines);

/** La taille du prénom dans une place donnée. Deux lignes s'empilent toujours : jumeaux, ou prénom à venir. */
export function nameFit(lines: string[], theme: Theme, room: { width: number; height: number }, largest: number) {
  const { widest } = lettersOf(lines, theme.font);
  return Math.min(largest * theme.grow, room.width / widest, (room.height * theme.grow) / (lines.length * 1.12));
}

/** La taille du titre d'un journal : il remplit sa place sans couper un mot. */
export function headlineFit(headline: string, theme: Theme, room: { width: number; height: number }, largest: number) {
  const wide = (text: string) => lettersOf([text], theme.font).widest * 1.04;
  // On va à la ligne comme la page : l'espace insécable ne se coupe pas.
  const rows = (size: number) => headline.split(' ').reduce<string[]>((lines, word) => {
    const longer = [lines.at(-1), word].filter(Boolean).join(' ');
    return size * wide(longer) <= room.width ? [...lines.slice(0, -1), longer] : [...lines, word];
  }, ['']).filter(Boolean);
  const fits = (size: number) => {
    const lines = rows(size);
    return lines.every((line) => size * wide(line) <= room.width) && lines.length * size * 1.06 <= room.height;
  };
  let size = largest;
  while (size > 24 && !fits(size)) size -= 2;
  return size;
}
