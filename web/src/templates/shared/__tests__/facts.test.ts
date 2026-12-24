import { expect, test } from 'vitest';
import type { PublicEvent } from '@/lib/api';
import { invitationFacts } from '../facts';
import { momentKind } from '../moments';

const event = {
  slug: 's', type: 'WEDDING', names: ['Khady Sarr', 'Ibrahima Ba'], photos: ['/photos/a', '/photos/b'], site: true,
  moments: [
    { name: 'Réception', main: false, date: '2027-06-12', time: '19:30' },
    { name: 'Lendemain', main: false },
    { name: 'Cérémonie', main: true, date: '2027-06-12', time: '14:00', place: 'Dakar' },
    { name: 'Any time', main: false, date: '2027-06-11' },
  ],
} as unknown as PublicEvent;

test('la fiche donne tout ce que les modèles affichent', () => {
  const facts = invitationFacts(event);
  expect(facts.moments.map((m) => m.name)).toEqual(['Any time', 'Cérémonie', 'Réception', 'Lendemain']);
  expect(facts).toMatchObject({ title: 'Khady & Ibrahima', cover: '/photos/a', gallery: ['/photos/b'], date: '2027-06-12', religion: 'OTHER' });
  expect(invitationFacts({ ...event, photos: [] })).toMatchObject({ cover: undefined, gallery: [] });
});

test('chaque moment a son dessin', () => {
  expect(['Any time', 'Henné', 'Réception', 'Mosquée', 'Mariage'].map((n) => momentKind(n, 'MUSLIM'))).toEqual(['eve', 'eve', 'party', 'mosque', 'rings']);
  expect([momentKind('Cérémonie', 'MUSLIM'), momentKind('Cérémonie religieuse', 'CHRISTIAN'), momentKind('Cérémonie')]).toEqual(['mosque', 'church', 'rings']);
});
