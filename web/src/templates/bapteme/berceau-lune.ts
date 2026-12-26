import type { Theme } from './theme';

/** Une lune berceau suspendue dans la nuit : les nuages s'écartent et la couverture se soulève. */
export const BERCEAU_LUNE: Theme = {
  id: 'berceau-lune',
  font: 'Grand Hotel',
  grow: 1.26,
  colors: {
    back: '#1a2257', text: '#fdf3e6', soft: '#cfcbe8', title: '#ffe2a4',
    card: '#fff8ee', ink: '#2b2a5e', faint: '#5d5a86', accent: '#8a5a1c', line: '#e3bb6c',
    key: '#2b2a5e', onKey: '#fff8ee', badge: '#ffe2a4', onBadge: '#2b2a5e',
    name: '#3a2a72', words: '#3b3566', glow: '#fff3ea',
  },
  zone: { top: 1510, bottom: 2230 },
  anchor: 0.9,
  opening: { hint: 'Touchez les nuages', x: 540, y: 1180 },
  medal: { x: 540, y: 960, r: 170 },
  crop: { tall: 560, print: 760 },
  date: 'Touchez l’étoile pour découvrir la date',
  reply: 'Touchez la lune pour répondre',
  album: 'moon',
};
