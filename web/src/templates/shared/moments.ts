/** Le dessin qui va avec un moment, d'après le nom que la famille lui donne. */
export type MomentKind = 'eve' | 'mosque' | 'church' | 'party' | 'rings';

export function momentKind(name: string, religion?: string | null): MomentKind {
  if (/henn|any ?time|tradition|veille|ndeup|xaware|lendemain/i.test(name)) return 'eve';
  if (/r[ée]ception|soir[ée]e|d[iî]ner|repas|d[ée]jeuner|cocktail|f[êe]te/i.test(name)) return 'party';
  if (/[ée]glise|messe|cath[ée]drale|b[ée]n[ée]diction/i.test(name)) return 'church';
  if (/mosqu[ée]e|nikk?ah?|takk/i.test(name)) return 'mosque';
  if (/c[ée]r[ée]monie|religieu/i.test(name)) return religion === 'MUSLIM' ? 'mosque' : religion === 'CHRISTIAN' ? 'church' : 'rings';
  return 'rings';
}

/** Ce qui se passe à un moment que tous les invités ne connaissent pas. Rien quand le nom ne dit pas lequel c'est. */
export function momentText(name: string, religion?: string | null): string | undefined {
  if (/c[ée]{2}t/i.test(name)) return 'Les femmes de la famille accompagnent la mariée dans sa maison.';
  if (/takk|nikk?ah?/i.test(name)) return 'Les pères et les témoins scellent l’union.';
  if (/fian[çc]ailles/i.test(name)) return 'Les deux familles se rencontrent et donnent leur bénédiction.';
  if (/mairie|civil/i.test(name)) return 'Le oui devant la loi, entouré des proches.';
  if (/messe/i.test(name)) return 'Les consentements, les alliances et la bénédiction.';
  if (/henn/i.test(name)) return religion === 'CHRISTIAN' ? undefined : 'Les mains se parent, entre chansons et rires.';
  return undefined;
}

/** Tracés dans un carré de 48, au trait. Le site, l'affiche et la vidéo dessinent les mêmes. */
export const MOMENT_PATHS: Record<MomentKind, string> = {
  eve: 'M24 5v5M17 14h14M19 14c-5 5-7 9-7 13s2 7 6 10h12c4-3 6-6 6-10s-2-8-7-13M17 41h14M24 21c-4 4-5 6-5 8a5 5 0 0 0 10 0c0-2-1-4-5-8Z',
  mosque: 'M7 41V27M41 41V27M5 27h4M39 27h4M7 27l0-5M41 27l0-5M13 41V28c0-7 7-9 11-15 4 6 11 8 11 15v13M24 13V8M5 41h38M20 41v-6a4 4 0 0 1 8 0v6',
  church: 'M24 4v10M20 8h8M14 24l10-10 10 10M14 24v17M34 24v17M14 29l-8 5v7M34 29l8 5v7M4 41h40M20 41v-7a4 4 0 0 1 8 0v7',
  party: 'M6 36h36M10 36a14 14 0 0 1 28 0M24 22v-4M21.5 15.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M10 41h28M18 28c1-2 3-3 5-3',
  rings: 'M8 29a10 10 0 1 0 20 0a10 10 0 1 0-20 0M20 29a10 10 0 1 0 20 0a10 10 0 1 0-20 0M15 12l3-4h5l3 4-5.5 6Z',
};
