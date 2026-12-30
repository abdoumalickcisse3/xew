import type { Theme } from '../tableau/theme';

/** Un gâteau sous les guirlandes : l'invité souffle les bougies. */
export const GATEAU_BOUGIES: Theme = {
  id: 'anniversaire/gateau', font: 'Allura', grow: 1.2, night: true,
  colors: {
    back: '#0b1730', text: '#fbead6', soft: '#dcc6ab', title: '#ffc99c',
    card: '#fff7ec', ink: '#3d2a2c', faint: '#75595a', accent: '#a8432f', line: '#e0a877',
    key: '#f3b186', onKey: '#2b1410', name: '#ffcda3', words: '#ffeedd',
  },
  zone: { top: 100, bottom: 730, width: 720 },
  poster: 'affiche.jpg',
  opening: { hint: 'Touchez les bougies pour souffler', x: 540, y: 880 },
  photo: { shape: 'medal', x: 900, y: 800, r: 118 },
  tall: { lift: 0 }, print: { lift: 60, zone: { top: 130, bottom: 700, width: 700 } },
  date: 'Touchez la bougie pour découvrir la date', reply: 'Touchez la part de gâteau pour répondre', album: 'candles',
};

/** Un maillot plié sur la pelouse : le prénom et l'âge sont dans son dos. */
export const MAILLOT_NUMERO: Theme = {
  id: 'anniversaire/maillot', font: 'Graduate', grow: 0.72, layout: 'shirt', night: true,
  colors: {
    back: '#24380f', text: '#f4f6ea', soft: '#d3dcbb', title: '#ffe066',
    card: '#fdfdf5', ink: '#20341c', faint: '#566b4e', accent: '#0b6b3f', line: '#d9b92e',
    key: '#ffd63f', onKey: '#17300f', name: '#f6f6ee', words: '#ffffff',
  },
  zone: { top: 400, bottom: 1320, width: 600 }, head: { top: 60, bottom: 280, width: 860 },
  opening: { hint: 'Touchez le maillot', x: 540, y: 860 },
  photo: { shape: 'medal', x: 850, y: 1480, r: 122 },
  tall: { lift: 110, head: { top: 150, bottom: 290, width: 900 }, medal: { x: 900, y: 1400 } },
  print: { lift: 180, zone: { top: 385, bottom: 1215, width: 600 }, head: { top: 192, bottom: 298, width: 940 }, medal: { x: 930, y: 1170 } },
  date: 'Touchez le ballon pour découvrir la date', reply: 'Touchez le sifflet pour répondre', album: 'shirt',
};

/** Deux voiles de tulle rose s'écartent sous un diadème. */
export const ROBE_TULLE: Theme = {
  id: 'anniversaire/tulle', font: 'Allura', grow: 1.2,
  colors: {
    back: '#fbeceb', text: '#6b3a45', soft: '#875560', title: '#a43f58',
    card: '#fffafa', ink: '#6b3a45', faint: '#875560', accent: '#a43f58', line: '#e2a9b0',
    key: '#a43f58', onKey: '#fffafa', name: '#a8425c', words: '#7a3f4d',
  },
  zone: { top: 230, bottom: 1010, width: 540 },
  opening: { hint: 'Touchez le nœud', x: 540, y: 700 },
  photo: { shape: 'medal', x: 190, y: 1130, r: 122 },
  tall: { lift: 0 }, print: { lift: 90, zone: { top: 220, bottom: 960, width: 540 }, medal: { x: 190, y: 1050 } },
  date: 'Touchez le diadème pour découvrir la date', reply: 'Touchez les ballerines pour répondre', album: 'tulle',
};

/** La personne fêtée fait la une du journal. */
export const UNE_JOURNAL: Theme = {
  id: 'anniversaire/journal', font: 'Playfair Display', grow: 0.8, layout: 'paper',
  colors: {
    back: '#ece4d4', text: '#2a231c', soft: '#5f5346', title: '#1f1a15',
    card: '#fbf6ea', ink: '#2a231c', faint: '#5f5346', accent: '#a01d3f', line: '#b5a78f',
    key: '#a01d3f', onKey: '#fff8ec', name: '#1c1815', words: '#2a231c',
  },
  zone: { top: 24, bottom: 526, width: 880 }, head: { top: 1480, bottom: 1880, width: 860 },
  opening: { hint: 'Touchez la ficelle', x: 545, y: 905 },
  photo: { shape: 'arch', left: 82, top: 542, width: 916, height: 916, gray: true },
  tall: { lift: 0 }, print: { lift: 10, photoHeight: 600 },
  date: 'Touchez la tasse pour découvrir la date', reply: 'Touchez la machine à écrire pour répondre', album: 'newspaper',
};

/** Une pile de vieilles photos se dénoue : la dernière est la sienne. */
export const PHOTOS_VIE: Theme = {
  id: 'anniversaire/photos', font: 'Allura', grow: 1.2,
  colors: {
    back: '#f6e3bd', text: '#4d2c12', soft: '#74502e', title: '#7a3712',
    card: '#fff8e8', ink: '#4d2c12', faint: '#74502e', accent: '#8c3f14', line: '#d0a05a',
    key: '#5a2c10', onKey: '#fff3dc', name: '#6b2c0e', words: '#472710',
  },
  zone: { top: 50, bottom: 530, width: 880 },
  opening: { hint: 'Touchez le ruban', x: 540, y: 1150 },
  photo: { shape: 'arch', left: 291, top: 998, width: 487, height: 696 },
  tall: { lift: 170, zone: { top: 190, bottom: 590, width: 900 } }, print: { lift: 225, zone: { top: 238, bottom: 582, width: 900 }, photoHeight: 360 },
  date: 'Touchez l’appareil photo pour découvrir la date', reply: 'Touchez la pile de photos pour répondre', album: 'prints',
};

export const THEMES = { GATEAU_BOUGIES, MAILLOT_NUMERO, ROBE_TULLE, UNE_JOURNAL, PHOTOS_VIE };
