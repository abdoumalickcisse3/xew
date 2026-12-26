import type { Theme } from './theme';

/** La calebasse sculptée, posée sur un pagne tissé, s'ouvre et laisse monter la lumière. */
export const CALEBASSE: Theme = {
  id: 'calebasse',
  font: 'Yeseva One',
  grow: 1,
  colors: {
    back: '#fbf1df', text: '#3c2412', soft: '#73563d', title: '#7a3f14',
    card: '#fffaf0', ink: '#3c2412', faint: '#73563d', accent: '#a5601c', line: '#d9b27a',
    key: '#1d2a5e', onKey: '#fff6e4', badge: '#1d2a5e', onBadge: '#fff6e4',
    name: '#ffe3a6', words: '#fff6e4', glow: '#0d1538',
  },
  zone: { top: 500, bottom: 1130 },
  anchor: 0.2,
  opening: { hint: 'Touchez la calebasse', x: 540, y: 1330 },
  medal: { x: 540, y: 1105, r: 165 },
  crop: { tall: 590, print: 880 },
  date: 'Touchez le cauri pour découvrir la date',
  reply: 'Touchez la calebasse pour répondre',
  album: 'calabash',
};
