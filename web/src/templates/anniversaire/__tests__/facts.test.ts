import { expect, test } from 'vitest';
import type { PublicEvent } from '@/lib/api';
import { momentKind } from '../../shared/moments';
import { headlineFit, written } from '../../tableau/facts';
import { birthdayWords, goodToKnow } from '../facts';
import { MAILLOT_NUMERO, UNE_JOURNAL } from '../themes';

type Birthday = NonNullable<PublicEvent['birthday']>;
const words = (names: string[], birthday: Partial<Birthday>, phase?: PublicEvent['phase']) => birthdayWords({ names, birthday: { host: 'SELF', hosts: [], ...birthday }, phase });
/** L'âge et « ans » ne se séparent jamais en fin de ligne. */
const plain = (text?: string) => text?.replaceAll('\u00a0', ' ');

test('chacun invite avec ses mots', () => {
  const self = words(['Awa'], { age: 40 });
  expect([self.hosts, self.invite, plain(self.note?.text), plain(self.headline), self.event]).toEqual(['', '', 'vous invite à ses 40 ans', 'Awa a 40 ans, ça se fête', 'Anniversaire d’Awa']);
  const parents = words(['Modou'], { age: 8, host: 'PARENTS', hosts: ['Awa Diop', 'Modou Fall'] });
  expect([parents.hosts, plain(parents.invite), parents.note, parents.number]).toEqual(['Awa Diop et Modou Fall', 'vous invitent aux 8 ans de', undefined, 8]);
  expect(plain(words(['Awa', 'Adama'], { age: 1, host: 'PARENTS', hosts: ['Fatou'] }).spoken)).toBe('Fatou vous invite au premier anniversaire d’Awa et Adama');
});

test('un âge caché ne se lit nulle part', () => {
  const hidden = words(['Awa'], { age: 40, hideAge: true });
  expect(JSON.stringify(hidden)).not.toContain('40');
  expect(hidden.note?.text).toBe('vous invite à son anniversaire');
  expect(words(['Awa', 'Adama'], {}).headline).toBe('Awa et Adama fêtent leur anniversaire');
});

test('une surprise se garde jusqu’à la fête', () => {
  const surprise = { age: 40, host: 'SURPRISE', hosts: ['Bineta et Cheikh'], hiddenAt: '19:30' } as const;
  expect(words(['Awa'], surprise as never)).toMatchObject({ headline: 'Chut, Awa ne sait rien', event: 'Anniversaire surprise d’Awa', note: { text: 'Chut, c’est une surprise : tout le monde caché à 19 h 30' } });
  expect(plain(words(['Awa'], surprise as never).invite)).toBe('vous invitent aux 40 ans de');
  expect(plain(words(['Awa'], surprise as never, 'AFTER').headline)).toBe('Awa a 40 ans, ça se fête');
});

test('les parents savent s’ils restent et quand revenir', () => {
  const know = (b: Partial<Birthday>) => goodToKnow({ names: ['Modou'], birthday: { host: 'PARENTS', child: true, ...b } });
  expect(know({ parentsStay: false, pickup: '18:30' })).toEqual([{ title: 'On garde les enfants', text: 'Vous pouvez venir les chercher à 18 h 30.' }]);
  expect(know({ child: false })).toEqual([]);
});

test('le maillot écrit en capitales, et le journal garde son titre dans la page', () => {
  expect(written(['Aïssatou'], MAILLOT_NUMERO)).toEqual(['AÏSSATOU']);
  const room = { width: 880, height: 270 };
  expect(headlineFit('Awa a 40 ans, ça se fête', UNE_JOURNAL, room, 128)).toBeGreaterThan(headlineFit('Chut, Serigne Mouhamadou Moustapha ne sait rien', UNE_JOURNAL, room, 128));
});

test('chaque moment d’un anniversaire a son dessin', () => {
  expect(['Goûter', 'Jeux', 'Gâteau', 'Dîner', 'Soirée'].map((n) => momentKind(n))).toEqual(['snack', 'games', 'cake', 'party', 'party']);
});
