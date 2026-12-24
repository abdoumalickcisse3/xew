import { expect, it, vi } from 'vitest';
import styles from '../styles.json';
import { drawPoster, FORMATS } from '../poster';

vi.mock('server-only', () => ({}));

const moments = [
  { name: 'Cérémonie', main: true, date: '2027-06-12', time: '14:00', place: 'Mosquée de Sacré-Cœur 3, Dakar', landmark: 'en face de la pharmacie' },
  { name: 'Réception', main: false, date: '2027-06-12', time: '19:30', place: 'Les Almadies, Dakar' },
];

// Le moteur de dessin refuse certaines mises en page, et seulement au moment de dessiner.
it.each(Object.keys(styles))('l’affiche de mariage %s se dessine', async (style) => {
  const event = { slug: 'essai', type: 'WEDDING', site: true, style, religion: 'MUSLIM', names: ['Khady Sarr', 'Ibrahima Ba'], photos: [], moments };
  const image = await (await drawPoster(event as unknown as Parameters<typeof drawPoster>[0], FORMATS.story)).arrayBuffer();
  expect(image.byteLength).toBeGreaterThan(10_000);
}, 30_000);
