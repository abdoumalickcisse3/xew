import { expect, test } from 'vitest';
import { momentOf, photoCount } from '../memories';

test('une nouvelle photo va dans le bon moment', () => {
  const details = { moments: [{ name: 'Henné', main: false, date: '2027-01-01' }, { name: 'Mariage', main: true, date: '2027-01-02' }] };
  expect(momentOf(details, '2027-01-01')).toBe('BEFORE');
  expect(momentOf(details, '2027-01-02')).toBe('DURING');
  expect(momentOf(details, '2027-01-03')).toBe('AFTER');
  expect(momentOf({}, '2027-01-03')).toBe('BEFORE');
});

test('le nombre de photos se lit bien', () => {
  expect([0, 1, 12].map(photoCount)).toEqual(['Aucune photo', '1 photo', '12 photos']);
});
