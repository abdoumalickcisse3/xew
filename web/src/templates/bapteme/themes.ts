import type { Theme } from '../tableau/theme';

/** Le trousseau du bébé : le prénom est brodé sur sa couverture. */
export const TROUSSEAU_BRODE: Theme = {
  id: 'bapteme/trousseau-brode', font: 'Allura', grow: 1.2,
  colors: {
    back: '#faf5ec', text: '#4a4438', soft: '#6f6858', title: '#8f4854',
    card: '#fffdf8', ink: '#4a4438', faint: '#6f6858', accent: '#8f4854', line: '#d3a9a6',
    key: '#5d6b4d', onKey: '#fffdf8', name: '#a2535f', words: '#4f5b43',
  },
  zone: { top: 770, bottom: 1270, width: 580 },
  opening: { hint: 'Touchez la couverture', x: 555, y: 1080 },
  photo: { shape: 'medal', x: 180, y: 1330, r: 116 },
  tall: { lift: 40 }, print: { lift: 330 },
  date: 'Touchez les chaussons pour découvrir la date', reply: 'Touchez le bonnet pour répondre', album: 'layette',
};

/** La main du bébé dans celles de ses parents. */
export const MAINS_FAMILLE: Theme = {
  id: 'bapteme/mains-famille', font: 'Allura', grow: 1.2,
  colors: {
    back: '#f7ecdc', text: '#4b3320', soft: '#74573c', title: '#7a4417',
    card: '#fffaf1', ink: '#4b3320', faint: '#74573c', accent: '#8a4f1d', line: '#cfa56c',
    key: '#5b3218', onKey: '#fff6e6', name: '#7a4417', words: '#5b3d22',
  },
  zone: { top: 210, bottom: 780, width: 900 },
  opening: { hint: 'Touchez les mains', x: 560, y: 1230 },
  photo: { shape: 'medal', x: 165, y: 1370, r: 118 },
  tall: { lift: 100, zone: { top: 180, bottom: 750, width: 880 } }, print: { lift: 300, zone: { top: 330, bottom: 770, width: 860 } },
  date: 'Touchez le bracelet pour découvrir la date', reply: 'Touchez la petite main pour répondre', album: 'hands',
};

/** Une carte bordée de dentelle sort de son enveloppe bleue. */
export const LETTRE_DENTELLE: Theme = {
  id: 'bapteme/lettre-dentelle', font: 'Pinyon Script', grow: 1.12,
  colors: {
    back: '#f7f1e6', text: '#3f4c5c', soft: '#5f6c7c', title: '#3f638a',
    card: '#fffdf7', ink: '#3f4c5c', faint: '#5f6c7c', accent: '#3f638a', line: '#a9bfd6',
    key: '#3f638a', onKey: '#fffdf7', name: '#3f6791', words: '#46566a',
  },
  zone: { top: 270, bottom: 1030, width: 590 },
  opening: { hint: 'Touchez le sceau', x: 545, y: 1285 },
  photo: { shape: 'medal', x: 190, y: 1330, r: 116 },
  tall: { lift: 0 }, print: { lift: 130 },
  date: 'Touchez le sceau pour découvrir la date', reply: 'Touchez l’enveloppe pour répondre', album: 'lace',
};

/** Un grand ruban de satin autour de la carte : le nœud se défait. */
export const GRAND_NOEUD: Theme = {
  id: 'bapteme/grand-noeud', font: 'Allura', grow: 1.2,
  colors: {
    back: '#fbf4ec', text: '#5a4340', soft: '#7d625e', title: '#a34f5b',
    card: '#fffdf9', ink: '#5a4340', faint: '#7d625e', accent: '#a34f5b', line: '#dfb2ad',
    key: '#a34f5b', onKey: '#fffdf9', name: '#ad5561', words: '#5a4340',
  },
  zone: { top: 370, bottom: 1170, width: 500 },
  opening: { hint: 'Touchez le ruban', x: 545, y: 720 },
  photo: { shape: 'medal', x: 545, y: 1290, r: 108 },
  tall: { lift: 0 }, print: { lift: 70, zone: { top: 360, bottom: 1040, width: 500 } },
  date: 'Touchez le cœur pour découvrir la date', reply: 'Touchez le nœud pour répondre', album: 'bow',
};

/** Des nuages sculptés dans le plâtre, une lune et des étoiles à la feuille d'or. */
export const NUAGES_RELIEF: Theme = {
  id: 'bapteme/nuages-relief', font: 'Parisienne', grow: 1,
  colors: {
    back: '#f6eedd', text: '#594a31', soft: '#77674a', title: '#8a6220',
    card: '#fffaef', ink: '#594a31', faint: '#77674a', accent: '#8a6220', line: '#d3b06a',
    key: '#6a4c1a', onKey: '#fff8e8', name: '#94691f', words: '#5d4d32',
  },
  zone: { top: 330, bottom: 1160, width: 520 },
  opening: { hint: 'Touchez les nuages', x: 540, y: 960 },
  photo: { shape: 'medal', x: 540, y: 1330, r: 116 },
  tall: { lift: 50 }, print: { lift: 170 },
  date: 'Touchez l’étoile pour découvrir la date', reply: 'Touchez la lune pour répondre', album: 'clouds',
};

/** La photo du bébé dans une arche dorée couverte de roses et d'hibiscus. */
export const PORTRAIT_FLEURI: Theme = {
  id: 'bapteme/portrait-fleuri', font: 'Allura', grow: 1.2,
  colors: {
    back: '#f4ecdf', text: '#4f4637', soft: '#73664f', title: '#8a6220',
    card: '#fffaf2', ink: '#4f4637', faint: '#73664f', accent: '#a34a58', line: '#d1ab6b',
    key: '#4d5a37', onKey: '#fffaf0', name: '#946b26', words: '#54493a',
  },
  zone: { top: 1070, bottom: 1660, width: 760 },
  opening: { hint: 'Touchez les voilages', x: 540, y: 500 },
  photo: { shape: 'arch', left: 209, top: 28, width: 667, height: 904 },
  tall: { lift: -20, zone: { top: 955, bottom: 1385, width: 640 } }, print: { lift: 205, zone: { top: 955, bottom: 1335, width: 600 } },
  date: 'Touchez la rose pour découvrir la date', reply: 'Touchez l’hibiscus pour répondre', album: 'garland',
};

/** Un boubou de bazin blanc brodé d'or et de bleu : le prénom est au milieu de la broderie. */
export const BRODERIE_BAZIN: Theme = {
  id: 'bapteme/broderie-bazin', font: 'Parisienne', grow: 1,
  colors: {
    back: '#f3f4f8', text: '#3d4a68', soft: '#5d6a88', title: '#7f5a17',
    card: '#ffffff', ink: '#3d4a68', faint: '#5d6a88', accent: '#8a6420', line: '#cfae67',
    key: '#3f5a94', onKey: '#ffffff', name: '#946a1e', words: '#46587f',
  },
  zone: { top: 450, bottom: 1040, width: 420 },
  opening: { hint: 'Touchez la broderie', x: 540, y: 700 },
  photo: { shape: 'medal', x: 540, y: 1240, r: 112 },
  tall: { lift: 0 }, print: { lift: 110 },
  date: 'Touchez les chaussons pour découvrir la date', reply: 'Touchez l’aiguille pour répondre', album: 'thread',
};

export const THEMES = { TROUSSEAU_BRODE, MAINS_FAMILLE, LETTRE_DENTELLE, GRAND_NOEUD, NUAGES_RELIEF, PORTRAIT_FLEURI, BRODERIE_BAZIN };
