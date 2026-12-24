import { expect, test } from 'vitest';
import { cleaned, missing } from '../sections';

const date = { when: '2019', title: 'La rencontre', text: '' };
const outfit = { name: 'Les dames', text: 'Bazin', colors: ['#1f6b4d'] };

test('les cases vides ne partent pas', () => {
  expect(cleaned([{ ...date, title: ' La rencontre ' }, { when: '', title: '', text: '' }], [outfit, { name: 'Les hommes', text: '', colors: [] }])).toEqual({ story: [date], dress: [outfit] });
});

test('sans conseil écrit, les couleurs sont nommées', () => {
  expect(cleaned([], [{ name: 'Les dames', text: '', colors: ['#1f6b4d', '#d9b062'] }]).dress[0]!.text).toBe('Vert et or');
});

test('dit ce qui manque', () => {
  expect(missing([date], [outfit])).toBeUndefined();
  expect(missing([{ ...date, when: '' }], [])).toMatch('quand');
  expect(missing([{ when: '', title: '', text: 'Un texte' }], [])).toMatch('titre');
  expect(missing([], [{ ...outfit, colors: [] }])).toMatch('Les dames');
});
