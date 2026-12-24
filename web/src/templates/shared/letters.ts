/** Les lettres de chaque écriture qui s'écartent de sa moyenne, en part de la taille de police. Les majuscules sont larges et inégales. */
const FONTS = {
  'Imperial Script': {
    average: 0.33,
    widths: {
      A: 0.93, B: 0.79, C: 0.56, D: 0.78, E: 0.55, F: 0.6, G: 0.71, H: 1.03, I: 0.59, J: 0.61, K: 0.84, L: 0.57, M: 1.19,
      N: 1.06, O: 0.64, P: 0.74, Q: 0.64, R: 0.74, S: 0.57, T: 0.66, U: 0.77, V: 0.6, W: 0.87, X: 0.72, Y: 0.74, Z: 0.74,
      i: 0.19, j: 0.17, l: 0.22, m: 0.46, t: 0.21, w: 0.49, ' ': 0.16,
    } as Record<string, number>,
  },
  'Luxurious Script': {
    average: 0.29,
    widths: {
      A: 0.65, B: 0.66, C: 0.53, D: 0.73, E: 0.47, F: 0.52, G: 0.58, H: 0.74, I: 0.6, J: 0.61, K: 0.63, L: 0.89, M: 0.67,
      N: 0.55, O: 0.53, P: 0.67, Q: 0.49, R: 0.72, S: 0.51, T: 0.52, U: 0.47, V: 0.5, W: 0.67, X: 0.66, Y: 0.43, Z: 0.63,
      f: 0.19, i: 0.17, j: 0.17, l: 0.16, m: 0.43, p: 0.38, t: 0.17, w: 0.44, ' ': 0.16,
    } as Record<string, number>,
  },
};

/** Largeur des prénoms à la taille de police 1 : le plus long seul, et tous sur une ligne avec leur « & ». Trop longs pour une ligne, ils s'empilent. */
export function lettersOf(firstNames: string[], font: keyof typeof FONTS) {
  const { average, widths } = FONTS[font];
  const width = (text: string) => [...text.normalize('NFD').replace(/\p{M}/gu, '')].reduce((sum, c) => sum + (widths[c] ?? average), 0);
  const widest = Math.max(...firstNames.map(width)) + 0.15;
  const all = firstNames.reduce((sum, n) => sum + width(n), 0.15) + (firstNames.length > 1 ? 0.85 : 0);
  return { widest, all, stacked: firstNames.length > 1 && all > 21 * average };
}
