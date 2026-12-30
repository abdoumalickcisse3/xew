import { expect, test } from 'vitest';
import type { EventResponse } from '@/api';
import { sortByDate, toCard } from '../events';

const event = (details: EventResponse['details'], status: EventResponse['status'] = 'PUBLISHED'): EventResponse => ({
  id: '1', slug: 'x', status, details, missing: [], photos: [], priceXof: 0, createdAt: '2026-12-01T00:00:00Z',
});
const on = (date: string) => [{ name: 'Fête', main: true, date }];
const today = '2026-12-21';

test('une carte résume la fête comme sur la maquette', () => {
  const wedding = toCard(event({ type: 'WEDDING', names: ['Mamadou Ba', 'Fatou Sy'], moments: on('2027-01-02') }), today);
  expect(wedding).toMatchObject({ title: 'Mamadou & Fatou', initials: 'M&F', summary: 'Mariage · 2 janv. 2027', countdown: 'J-12', past: false });
  expect(toCard(event({ type: 'BAPTISM', names: ['Awa'] }), today).title).toBe('Baptême d’Awa');
  expect(toCard(event({ type: 'BIRTHDAY', names: ['Modou'] }), today).title).toBe('Anniversaire de Modou');
});

test('une fiche vide reste lisible', () => {
  expect(toCard(event({}, 'DRAFT'), today)).toMatchObject({ title: 'Fête à compléter', summary: 'Fête · date à préciser', countdown: null, published: false, toPay: false, paid: false });
});

test('une carte dit ce qu’il reste à faire', () => {
  expect(toCard({ ...event({}, 'DRAFT'), acceptedXof: 10000 }, today)).toMatchObject({ toPay: true, paid: false });
  expect(toCard({ ...event({}, 'DRAFT'), acceptedXof: 10000, paidXof: 10000 }, today)).toMatchObject({ toPay: false, paid: true });
});

test('le jour même n’est pas passé, le lendemain si', () => {
  const e = event({ type: 'BIRTHDAY', names: ['Khadija'], moments: on(today) });
  expect(toCard(e, today)).toMatchObject({ countdown: 'Jour J', past: false });
  expect(toCard(e, '2026-12-22')).toMatchObject({ countdown: null, past: true });
});

test('la fête la plus proche vient en premier, celles sans date en dernier', () => {
  const [a, b, c] = [event({ moments: on('2027-02-14') }), event({}), event({ moments: on('2027-01-02') })];
  expect(sortByDate([a, b, c])).toEqual([c, a, b]);
});
