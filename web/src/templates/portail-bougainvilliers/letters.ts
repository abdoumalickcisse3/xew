/** Les lettres d'Imperial Script qui s'écartent de la moyenne, en part de la taille de police. Ses majuscules sont larges et inégales. */
const WIDTHS: Record<string, number> = {
  A: 0.93, B: 0.79, C: 0.56, D: 0.78, E: 0.55, F: 0.6, G: 0.71, H: 1.03, I: 0.59, J: 0.61, K: 0.84, L: 0.57, M: 1.19,
  N: 1.06, O: 0.64, P: 0.74, Q: 0.64, R: 0.74, S: 0.57, T: 0.66, U: 0.77, V: 0.6, W: 0.87, X: 0.72, Y: 0.74, Z: 0.74,
  i: 0.19, j: 0.17, l: 0.22, m: 0.46, t: 0.21, w: 0.49, ' ': 0.16,
};
const width = (text: string) => [...text.normalize('NFD').replace(/\p{M}/gu, '')].reduce((sum, c) => sum + (WIDTHS[c] ?? 0.33), 0);

/** Largeur des prénoms à la taille de police 1 : le plus long seul, et tous sur une ligne avec leur « & ». Trop longs pour une ligne, ils s'empilent. */
export function lettersOf(firstNames: string[]) {
  const widest = Math.max(...firstNames.map(width)) + 0.15;
  const all = firstNames.reduce((sum, n) => sum + width(n), 0.15) + (firstNames.length > 1 ? 0.85 : 0);
  return { widest, all, stacked: firstNames.length > 1 && all > 7 };
}
