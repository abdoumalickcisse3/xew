import { expect, test } from 'vitest';
import { daysUntil, longDate, mediumDate } from '../dates';

test('le jour de la semaine est calculé, jamais deviné', () => {
  expect(longDate('2027-01-17')).toBe('Dimanche 17 janvier 2027');
  expect(longDate('2028-12-02')).toBe('Samedi 2 décembre 2028');
  expect(mediumDate('2027-01-02')).toBe('2 janv. 2027');
});

test('le compte à rebours traverse les mois et les années', () => {
  expect(daysUntil('2027-01-02', '2026-12-22')).toBe(11);
});
