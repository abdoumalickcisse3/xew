import { expect, test } from 'vitest';
import { calendrier, dateLongue, heureLisible, lienAgenda } from './dates';

test('le jour de la semaine est calculé, jamais deviné', () => {
  expect(dateLongue('2027-01-17')).toBe('Dimanche 17 janvier 2027');
  expect(dateLongue('2028-12-02')).toBe('Samedi 2 décembre 2028');
});

test('le calendrier commence le lundi', () => {
  const fevrier = calendrier('2027-02-20');
  expect(fevrier[0]).toBe('2027-02-01');
  expect(fevrier).toHaveLength(28);
  const janvier = calendrier('2027-01-02');
  expect(janvier.slice(0, 5)).toEqual([null, null, null, null, '2027-01-01']);
  expect(calendrier('2028-02-01').at(-1)).toBe('2028-02-29');
});

test('les heures se lisent en français', () => {
  expect(heureLisible('17:00')).toBe('17 h');
  expect(heureLisible('16:30')).toBe('16 h 30');
});

test("l'agenda dure toute la journée sans heure connue", () => {
  expect(lienAgenda('Mariage', '2027-12-31', null, 'Dakar')).toContain('20271231%2F20280101');
  expect(lienAgenda('Mariage', '2027-02-20', '17:00', 'Dakar')).toContain('20270220T170000Z%2F20270220T210000Z');
});
