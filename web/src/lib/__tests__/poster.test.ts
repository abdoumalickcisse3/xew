import { expect, it, vi } from 'vitest';
import styles from '../styles.json';
import { drawPoster, FORMATS } from '../poster';

vi.mock('server-only', () => ({}));

const moments = [
  { name: 'Cérémonie', main: true, date: '2027-06-12', time: '14:00', place: 'Mosquée de Sacré-Cœur 3, Dakar', landmark: 'en face de la pharmacie' },
  { name: 'Réception', main: false, date: '2027-06-12', time: '19:30', place: 'Les Almadies, Dakar' },
];

const BAPTISMS = ['TROUSSEAU_BRODE', 'MAINS_FAMILLE', 'LETTRE_DENTELLE', 'GRAND_NOEUD', 'NUAGES_RELIEF', 'PORTRAIT_FLEURI', 'BRODERIE_BAZIN'];
const BIRTHDAYS = ['GATEAU_BOUGIES', 'MAILLOT_NUMERO', 'ROBE_TULLE', 'UNE_JOURNAL', 'PHOTOS_VIE'];
const draws = async (event: object) => {
  const image = await (await drawPoster({ slug: 'essai', site: true, religion: 'MUSLIM', photos: [], moments, ...event } as unknown as Parameters<typeof drawPoster>[0], FORMATS.story)).arrayBuffer();
  expect(image.byteLength).toBeGreaterThan(10_000);
};

// Le moteur de dessin refuse certaines mises en page, et seulement au moment de dessiner.
it.each(Object.keys(styles).filter((s) => ![...BAPTISMS, ...BIRTHDAYS].includes(s)))('l’affiche de mariage %s se dessine', (style) => draws({ type: 'WEDDING', style, names: ['Khady Sarr', 'Ibrahima Ba'] }), 30_000);

it.each(BAPTISMS)('l’affiche de baptême %s se dessine, prénom écrit ou gardé secret', async (style) => {
  const baby = { gender: 'GIRL', parents: ['Awa Diop', 'Modou Fall'], sponsors: ['Aïssatou Ndiaye'], secret: false };
  await draws({ type: 'BAPTISM', style, names: ['Mariama'], baby });
  await draws({ type: 'BAPTISM', style, names: [], baby: { gender: 'TWINS', parents: ['Awa Diop'], sponsors: [], secret: true } });
}, 30_000);

it.each(BIRTHDAYS)('l’affiche d’anniversaire %s se dessine, avec ou sans âge, seul, à deux ou en surprise', async (style) => {
  const birthday = { age: 8, hideAge: false, child: true, host: 'PARENTS', hosts: ['Awa Diop', 'Modou Fall'], parentsStay: true, allergies: false };
  await draws({ type: 'BIRTHDAY', style, names: ['Modou'], birthday });
  await draws({ type: 'BIRTHDAY', style, names: ['Awa', 'Adama'], birthday: { hideAge: true, host: 'SELF', hosts: [] } });
  await draws({ type: 'BIRTHDAY', style, names: ['Awa'], birthday: { age: 40, host: 'SURPRISE', hosts: ['Bineta et Cheikh'], hiddenAt: '19:30' } });
}, 30_000);
