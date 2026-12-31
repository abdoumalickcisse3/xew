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
  Parisienne: {
    average: 0.38,
    widths: {
      A: 1.14, B: 1.01, C: 0.64, D: 0.98, E: 0.65, F: 0.79, G: 0.71, H: 1.08, I: 0.74, J: 0.62, K: 1.16, L: 0.83, M: 1.21,
      N: 1.02, O: 0.77, P: 0.88, Q: 0.74, R: 1.06, S: 0.86, T: 0.76, U: 1.16, V: 1.08, W: 1.36, X: 1.25, Y: 0.99, Z: 0.74,
      f: 0.26, i: 0.18, j: 0.27, l: 0.27, m: 0.66, n: 0.5, r: 0.29, s: 0.27, t: 0.27, w: 0.49, x: 0.47, ' ': 0.29,
    } as Record<string, number>,
  },
  Ephesis: {
    average: 0.32,
    widths: {
      A: 1.06, B: 0.9, C: 0.74, D: 0.82, E: 0.84, F: 0.76, G: 0.81, H: 0.87, I: 0.52, J: 0.48, K: 0.8, L: 0.69, M: 1.07,
      N: 0.86, O: 0.93, P: 0.71, Q: 0.94, R: 0.72, S: 0.66, T: 0.76, U: 0.9, V: 0.76, W: 1.08, X: 0.78, Y: 0.73, Z: 0.6,
      e: 0.25, f: 0.23, i: 0.23, j: 0.21, l: 0.2, m: 0.53, t: 0.22, w: 0.48, ' ': 0.19,
    } as Record<string, number>,
  },
  Allura: {
    average: 0.37,
    widths: {
      A: 0.85, B: 0.65, C: 0.53, D: 0.87, E: 0.72, F: 0.53, G: 0.8, H: 0.75, I: 0.43, J: 0.57, K: 0.56, L: 0.41, M: 1.09,
      N: 0.78, O: 0.7, P: 0.54, Q: 0.67, R: 0.54, S: 0.59, T: 0.34, U: 0.53, V: 0.61, W: 0.97, X: 0.68, Y: 0.53, Z: 0.52,
      a: 0.45, f: 0.28, h: 0.45, i: 0.23, j: 0.21, l: 0.23, m: 0.58, t: 0.23, w: 0.55, ' ': 0.22,
    } as Record<string, number>,
  },
  'Pinyon Script': {
    average: 0.38,
    widths: {
      A: 0.79, B: 0.8, C: 0.63, D: 0.79, E: 0.48, F: 0.61, G: 0.53, H: 0.85, I: 0.65, J: 0.6, K: 0.84, L: 0.75, M: 0.94,
      N: 0.72, O: 0.55, P: 0.63, Q: 0.7, R: 0.86, S: 0.51, T: 0.55, U: 0.5, V: 0.5, W: 0.84, X: 0.85, Y: 0.63, Z: 0.78,
      i: 0.22, j: 0.19, l: 0.22, m: 0.7, n: 0.51, s: 0.29, t: 0.21, w: 0.56, ' ': 0.25,
    } as Record<string, number>,
  },
  Graduate: {
    average: 0.67,
    widths: {
      A: 0.66, B: 0.68, C: 0.6, D: 0.69, E: 0.64, F: 0.6, G: 0.62, H: 0.79, I: 0.39, J: 0.54, K: 0.67, L: 0.56, M: 0.95,
      N: 0.81, O: 0.65, P: 0.62, Q: 0.65, R: 0.7, S: 0.6, T: 0.58, U: 0.74, V: 0.69, W: 1.03, X: 0.65, Y: 0.61, Z: 0.6,
      i: 0.39, j: 0.54, m: 0.95, n: 0.81, w: 1.03, ' ': 0.35,
    } as Record<string, number>,
  },
  'Playfair Display': {
    average: 0.54,
    widths: {
      A: 0.69, B: 0.7, C: 0.72, D: 0.81, E: 0.65, F: 0.61, G: 0.76, H: 0.83, I: 0.4, J: 0.39, K: 0.75, L: 0.63, M: 0.96,
      N: 0.73, O: 0.83, P: 0.68, Q: 0.83, R: 0.72, S: 0.61, T: 0.7, U: 0.69, V: 0.69, W: 1.01, X: 0.73, Y: 0.64, Z: 0.61,
      b: 0.6, d: 0.61, f: 0.36, h: 0.62, i: 0.33, j: 0.32, k: 0.61, l: 0.33, m: 0.92, n: 0.62, p: 0.61, q: 0.6, s: 0.47, t: 0.35, u: 0.62, w: 0.8, ' ': 0.22,
    } as Record<string, number>,
  },
  Italianno: {
    average: 0.28,
    widths: {
      A: 0.77, B: 0.56, C: 0.53, D: 0.63, E: 0.48, F: 0.58, G: 0.58, H: 0.77, I: 0.36, J: 0.2, K: 0.56, L: 0.55, M: 0.83,
      N: 0.72, O: 0.59, P: 0.54, Q: 0.6, R: 0.6, S: 0.45, T: 0.43, U: 0.61, V: 0.54, W: 0.89, X: 0.54, Y: 0.45, Z: 0.45,
      f: 0.18, i: 0.19, j: 0.13, l: 0.21, m: 0.47, t: 0.2, u: 0.39, w: 0.5, y: 0.34, ' ': 0.17,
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
