import { expect, it, vi } from 'vitest';
import styles from '../styles.json';
import { drawPoster, FORMATS } from '../poster';

vi.mock('server-only', () => ({}));

const moments = [
  { name: 'Cérémonie', main: true, date: '2027-06-12', time: '14:00', place: 'Mosquée de Sacré-Cœur 3, Dakar', landmark: 'en face de la pharmacie' },
  { name: 'Réception', main: false, date: '2027-06-12', time: '19:30', place: 'Les Almadies, Dakar' },
];

const BAPTISMS = ['TROUSSEAU_BRODE', 'MAINS_FAMILLE', 'LETTRE_DENTELLE', 'GRAND_NOEUD', 'NUAGES_RELIEF', 'PORTRAIT_FLEURI', 'BRODERIE_BAZIN'];
const draws = async (event: object) => {
  const image = await (await drawPoster({ slug: 'essai', site: true, religion: 'MUSLIM', photos: [], moments, ...event } as unknown as Parameters<typeof drawPoster>[0], FORMATS.story)).arrayBuffer();
  expect(image.byteLength).toBeGreaterThan(10_000);
};

// Le moteur de dessin refuse certaines mises en page, et seulement au moment de dessiner.
it.each(Object.keys(styles).filter((s) => !BAPTISMS.includes(s)))('l’affiche de mariage %s se dessine', (style) => draws({ type: 'WEDDING', style, names: ['Khady Sarr', 'Ibrahima Ba'] }), 30_000);

it.each(BAPTISMS)('l’affiche de baptême %s se dessine, prénom écrit ou gardé secret', async (style) => {
  const baby = { gender: 'GIRL', parents: ['Awa Diop', 'Modou Fall'], sponsors: ['Aïssatou Ndiaye'], secret: false };
  await draws({ type: 'BAPTISM', style, names: ['Mariama'], baby });
  await draws({ type: 'BAPTISM', style, names: [], baby: { gender: 'TWINS', parents: ['Awa Diop'], sponsors: [], secret: true } });
}, 30_000);
