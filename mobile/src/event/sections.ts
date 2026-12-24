import type { Sections } from '@/api';

export type StoryDate = Sections['story'][number];
export type Outfit = Sections['dress'][number];

/** Les mêmes limites que le serveur. */
export const MAX_DATES = 5;
export const MAX_COLORS = 4;

/** Des couleurs de tissu, pour choisir sans écrire de code. */
export const CLOTHS: readonly [string, string][] = [
  ['#1f6b4d', 'Vert'], ['#17306e', 'Bleu nuit'], ['#7fb2d9', 'Bleu ciel'], ['#74172c', 'Bordeaux'], ['#c0392b', 'Rouge'], ['#d98299', 'Rose'],
  ['#6a3d7c', 'Violet'], ['#d9742b', 'Orange'], ['#d9b062', 'Or'], ['#f3e6c8', 'Crème'], ['#ffffff', 'Blanc'], ['#8a6420', 'Marron'], ['#9aa0a6', 'Gris'], ['#1c1a18', 'Noir'],
];

const colorNames = (colors: string[]) => {
  const names = colors.map((c) => CLOTHS.find(([v]) => v === c)?.[1]).filter((n) => n !== undefined).map((n, i) => (i ? n.toLowerCase() : n));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names.at(-1)}` : (names[0] ?? 'Ces couleurs');
};

/** Une date sans titre et une tenue sans couleur ne paraissent pas : elles sont laissées de côté. Sans conseil écrit, on nomme les couleurs. */
export const cleaned = (story: StoryDate[], dress: Outfit[]): Sections => ({
  story: story.map((s) => ({ when: s.when.trim(), title: s.title.trim(), text: s.text?.trim() })).filter((s) => s.title && s.when),
  dress: dress.map((d) => ({ ...d, text: d.text.trim() || colorNames(d.colors) })).filter((d) => d.colors.length > 0),
});

/** Ce qui manque avant d'enregistrer, ou rien. */
export function missing(story: StoryDate[], dress: Outfit[]): string | undefined {
  if (story.some((s) => Boolean(s.title.trim()) !== Boolean(s.when.trim()))) return 'Chaque date a besoin d’un « quand » et d’un titre.';
  if (story.some((s) => s.text?.trim() && !s.title.trim())) return 'Donne un titre à chaque date.';
  if (dress.some((d) => d.text.trim() && !d.colors.length)) return `Choisis au moins une couleur pour « ${dress.find((d) => d.text.trim() && !d.colors.length)!.name} ».`;
  return undefined;
}
