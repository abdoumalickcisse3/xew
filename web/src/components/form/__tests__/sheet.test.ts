import { expect, test } from 'vitest';
import { type Answers, changeReligion, couple, EMPTY, firstGap, fromParty, isPhone, modelsFor, packName, priceOf, toggleMoment, toSheet, typedPhone, whatIsMissing } from '../sheet';

const TODAY = '2027-01-10';
const at = (name: string, date = '2027-06-12') => ({ name, date, time: '17:00', place: 'Yoff', mark: '' });
const full: Answers = { ...EMPTY, her: 'Aminata Diop', him: 'Cheikh Fall', religion: 'MUSLIM', moments: [at('Takk'), at('Réception')], main: 1, pack: 'SITE' };

test('les prix sont ceux de la grille validée', () => {
  expect((['FILES', 'SITE', 'SOUVENIRS'] as const).map((pack) => priceOf({ pack }))).toEqual([5_000, 10_000, 15_000]);
  expect(packName('FILES')).toBe('La vidéo, l’affiche et l’invitation en PDF');
  expect(packName('FILES', ['POSTER'])).toBe('L’affiche');
});

test('le programme suit l’ordre des étapes et la réception compte le plus', () => {
  const first = toggleMoment({ ...EMPTY, religion: 'MUSLIM' }, 'Réception');
  const then = toggleMoment({ ...EMPTY, religion: 'MUSLIM', ...first }, 'Henné');
  expect(then.moments.map((m) => m.name)).toEqual(['Henné', 'Réception']);
  expect(then.main).toBe(1);
});

test('un mariage chrétien ne garde ni le takk ni un modèle musulman', () => {
  const next = changeReligion({ ...full, style: 'MOUCHARABIEH' }, 'CHRISTIAN');
  expect(next.moments.map((m) => m.name)).toEqual(['Réception']);
  expect(next.style).toBe('BISMILLAH_OR');
  expect(modelsFor('CHRISTIAN')).toHaveLength(6);
  expect(modelsFor('MUSLIM')).toHaveLength(9);
});

test('la première réponse qui manque est retrouvée', () => {
  expect(firstGap(EMPTY, TODAY)?.step).toBe('noms');
  expect(firstGap({ ...full, moments: [at('Takk'), at('Réception', '2026-12-01')] }, TODAY)).toEqual({ step: 'quand', at: 1 });
  expect(firstGap({ ...full, pack: '' }, TODAY)?.step).toBe('formule');
  expect(firstGap(full, TODAY)).toBeUndefined();
  expect(whatIsMissing({ ...at('Takk'), time: '', place: ' ' }, TODAY)).toBe('Il manque l’heure et le lieu.');
});

test('la fiche fait l’aller-retour sans perdre ce que le formulaire ne montre pas', () => {
  const sheet = toSheet(full, { location: { lat: 14.7, lon: -17.4 } } as never);
  expect(sheet).toMatchObject({ type: 'WEDDING', names: ['Aminata Diop', 'Cheikh Fall'], deliverables: ['SITE'], memories: [], location: { lat: 14.7 } });
  expect(fromParty({ details: sheet })).toEqual(full);
  expect(toSheet({ ...full, pack: 'FILES' }).deliverables).toEqual(['VIDEO', 'POSTER', 'GUEST_PDF']);
  expect(toSheet({ ...full, pack: 'FILES' }, { ...sheet, deliverables: ['POSTER'] }, true).deliverables, 'une formule payée ne bouge plus').toEqual(['POSTER']);
  expect(couple(full)).toBe('Aminata & Cheikh');
});

test('un numéro s’écrit du Sénégal ou de l’étranger', () => {
  expect(isPhone('77 555 01 23')).toBe(true);
  expect(isPhone('77 555 01')).toBe(false);
  expect(isPhone('+33 6 12 34 56 78')).toBe(true);
  expect(typedPhone('+33a6')).toBe('+336');
});
