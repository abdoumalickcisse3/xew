import type { Theme } from './theme';

/** Un berceau doré sous son voile : le tulle s'écarte, noué de fleurs blanches. */
export const VOILE_FLEURI: Theme = {
  id: 'voile-fleuri',
  font: 'Parisienne',
  grow: 1.18,
  colors: {
    back: '#f6f3ea', text: '#33402f', soft: '#5f6d5a', title: '#3f5a43',
    card: '#fffdf8', ink: '#33402f', faint: '#5f6d5a', accent: '#a2563f', line: '#cfb074',
    key: '#3f5a43', onKey: '#ffffff', badge: '#3f5a43', onBadge: '#ffffff',
    name: '#3f5a43', words: '#3f4a3a', glow: '#fbf8ef',
  },
  zone: { top: 1660, bottom: 2270 },
  anchor: 0.9,
  opening: { hint: 'Touchez le voile', x: 540, y: 1010 },
  medal: { x: 540, y: 890, r: 150 },
  crop: { tall: 520, print: 690 },
  date: 'Touchez les fleurs pour découvrir la date',
  reply: 'Touchez le berceau pour répondre',
  album: 'veil',
};
