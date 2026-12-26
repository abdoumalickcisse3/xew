import { expect, test } from 'vitest';
import type { PublicEvent } from '@/lib/api';
import { momentKind } from '../../shared/moments';
import { babyWords } from '../facts';

type Sheet = Parameters<typeof babyWords>[0];
const baby = { gender: 'GIRL', parents: ['Awa Diop', 'Modou Fall'], sponsors: ['Aïssatou Ndiaye'], secret: false } as NonNullable<PublicEvent['baby']>;
const words = (event: Partial<Sheet>) => babyWords({ names: ['Mariama'], baby, religion: 'MUSLIM', ...event });

test('l’invitation nomme le bébé, ses parents et son homonyme', () => {
  expect(words({})).toMatchObject({
    lines: ['Mariama'], invite: 'vous invitent au baptême de', event: 'Baptême de Mariama', sponsors: { label: 'Homonyme', names: 'Aïssatou Ndiaye' },
  });
  expect(words({ names: ['Awa', 'Adama'] }).lines).toEqual(['Awa', '& Adama']);
  expect(words({ religion: 'CHRISTIAN', baby: { ...baby, sponsors: ['Jean', 'Rose'] } }).sponsors).toEqual({ label: 'Parrain et marraine', names: 'Jean et Rose' });
});

test('un prénom gardé secret se promet, sans jamais laisser un vide', () => {
  expect(words({ names: [] })).toMatchObject({ named: false, lines: ['Un prénom', 'sera donné'], invite: 'vous invitent au baptême de leur fille', event: 'Baptême chez Awa Diop et Modou Fall' });
  expect(words({ names: [], baby: { ...baby, gender: 'TWINS', parents: ['Awa Diop'] } })).toMatchObject({ lines: ['Deux prénoms', 'seront donnés'], invite: 'vous invite au baptême de ses jumeaux' });
  expect(words({ names: [], phase: 'AFTER' }).lines).toEqual(['Notre bébé']);
});

test('chaque moment du baptême a son dessin', () => {
  expect(['Cérémonie du prénom', 'Déjeuner', 'Après-midi des femmes'].map((n) => momentKind(n, 'MUSLIM'))).toEqual(['mosque', 'party', 'drum']);
});
