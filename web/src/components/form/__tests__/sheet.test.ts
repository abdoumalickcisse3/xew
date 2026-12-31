import { expect, test } from 'vitest';
import { type Answers, changeParty, changeReligion, couple, EMPTY, firstGap, fromParty, heroProof, isPhone, modelsFor, packName, priceOf, toggleMoment, toSheet, typedPhone, usualFor, whatIsMissing, who } from '../sheet';

const TODAY = '2027-01-10';
const at = (name: string, date = '2027-06-12') => ({ name, date, time: '17:00', place: 'Yoff', mark: '' });
const full: Answers = { ...EMPTY, her: 'Aminata Diop', him: 'Cheikh Fall', religion: 'MUSLIM', consent: true, moments: [at('Takk'), at('Réception')], main: 1, pack: 'SITE' };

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
  expect(modelsFor({ ...EMPTY, religion: 'CHRISTIAN' })).toHaveLength(6);
  expect(modelsFor({ ...EMPTY, religion: 'MUSLIM' })).toHaveLength(9);
});

test('la première réponse qui manque est retrouvée', () => {
  expect(firstGap(EMPTY, TODAY)?.step).toBe('noms');
  expect(firstGap({ ...full, moments: [at('Takk'), at('Réception', '2026-12-01')] }, TODAY)).toEqual({ step: 'quand', at: 1 });
  expect(firstGap({ ...full, pack: '' }, TODAY)?.step).toBe('formule');
  expect(firstGap(full, TODAY)).toBeUndefined();
  expect(firstGap({ ...full, consent: false }, TODAY)?.step, 'garder la religion demande un accord').toBe('religion');
  expect(firstGap({ ...full, consent: false }, TODAY, true)).toBeUndefined();
  expect(firstGap({ ...full, consent: false, religion: 'OTHER' }, TODAY)).toBeUndefined();
  expect(whatIsMissing({ ...at('Takk'), time: '', place: ' ' }, TODAY)).toBe('Il manque l’heure et le lieu.');
});

test('la fiche fait l’aller-retour sans perdre ce que le formulaire ne montre pas', () => {
  const sheet = toSheet(full, { location: { lat: 14.7, lon: -17.4 } } as never);
  expect(sheet).toMatchObject({ type: 'WEDDING', religionConsent: true, names: ['Aminata Diop', 'Cheikh Fall'], deliverables: ['SITE'], memories: [], location: { lat: 14.7 } });
  expect(fromParty({ details: sheet })).toEqual(full);
  expect(toSheet({ ...full, pack: 'FILES' }).deliverables).toEqual(['VIDEO', 'POSTER', 'GUEST_PDF']);
  expect(toSheet({ ...full, pack: 'FILES' }, { ...sheet, deliverables: ['POSTER'] }, true).deliverables, 'une formule payée ne bouge plus').toEqual(['POSTER']);
  expect(couple(full)).toBe('Aminata & Cheikh');
});

test('un baptême a ses étapes, ses modèles, et un prénom qui peut attendre', () => {
  const started: Answers = { ...full, ...changeParty(full, 'BAPTISM') };
  expect(started).toMatchObject({ moments: [], style: 'TROUSSEAU_BRODE' });
  expect(modelsFor(started)).toHaveLength(7);
  expect(firstGap(started, TODAY)?.step).toBe('bebe');
  const secret: Answers = { ...started, baby: { gender: 'GIRL', secret: true, names: ['Mariama', ''], parents: ['Awa Diop', ''], sponsors: ['', ''] }, moments: [at('Cérémonie du prénom')] };
  expect(firstGap({ ...secret, baby: { ...secret.baby, parents: ['', ''] } }, TODAY)?.step).toBe('parents');
  expect(firstGap(secret, TODAY)).toBeUndefined();
  expect(who(secret)).toBe('Le bébé d’Awa');
  const sheet = toSheet(secret);
  expect(JSON.stringify(sheet), 'un prénom secret ne quitte pas le téléphone').not.toContain('Mariama');
  expect(sheet).toMatchObject({ type: 'BAPTISM', names: [], baby: { gender: 'GIRL', secret: true, parents: ['Awa Diop'], sponsors: [] } });
  const told: Answers = { ...secret, her: '', him: '', baby: { ...secret.baby, gender: 'TWINS', secret: false, names: ['Mariama', 'Moussa'] } };
  expect(fromParty({ details: toSheet(told) })).toEqual(told);
  expect(who(told)).toBe('Mariama & Moussa');
});

test('un anniversaire se prépare sans cérémonie, et l’âge range les étapes et les modèles', () => {
  const started: Answers = { ...EMPTY, ...changeParty(EMPTY, 'BIRTHDAY'), pack: 'SITE' };
  expect(firstGap(started, TODAY)?.step).toBe('heros');
  const child: Answers = { ...started, birthday: { ...EMPTY.birthday, names: ['Modou', ''], age: '8', host: 'PARENTS', hosts: 'Awa Diop et Modou Fall', pickup: '18:30', allergies: true, word: 'En maillot de foot' }, moments: [at('Goûter')] };
  expect(usualFor(child).map(([n]) => n)).toEqual(['Goûter', 'Jeux', 'Gâteau']);
  expect(modelsFor(child).map((m) => m.style).slice(0, 2)).toEqual(['MAILLOT_NUMERO', 'ROBE_TULLE']);
  expect(modelsFor(child)).toHaveLength(5);
  expect(firstGap({ ...child, birthday: { ...child.birthday, hosts: ' ' } }, TODAY)?.step).toBe('hote');
  expect(firstGap(child, TODAY)).toBeUndefined();
  expect(toSheet(child)).toMatchObject({ type: 'BIRTHDAY', religion: 'OTHER', names: ['Modou'], birthday: { age: 8, child: true, host: 'PARENTS', hosts: ['Awa Diop', 'Modou Fall'], pickup: '18:30', parentsStay: true, allergies: true } });
  expect(fromParty({ details: toSheet(child) })).toEqual({ ...child, religion: 'OTHER' });
  expect(heroProof(child)).toBe('Modou a 8 ans');
});

test('une surprise dit qui la prépare, et un adulte n’a pas d’heure de sortie', () => {
  const awa: Answers = { ...EMPTY, ...changeParty(EMPTY, 'BIRTHDAY'), birthday: { ...EMPTY.birthday, names: ['Awa', ''], age: '40', hideAge: true, host: 'SURPRISE', hosts: 'Bineta', hiddenAt: '19:30', pickup: '18:30' }, moments: [at('Dîner')], pack: 'SITE' };
  expect(usualFor(awa).map(([n]) => n)).toEqual(['Déjeuner', 'Dîner', 'Gâteau', 'Soirée']);
  expect(heroProof(awa)).toBe('Awa fête son anniversaire');
  expect(toSheet(awa).birthday).toMatchObject({ child: false, hideAge: true, hosts: ['Bineta'], hiddenAt: '19:30', pickup: undefined, parentsStay: false });
  expect(toSheet({ ...awa, birthday: { ...awa.birthday, host: 'SELF' } }).birthday).toMatchObject({ hosts: [], hiddenAt: undefined });
  expect(toSheet({ ...awa, ...changeParty(awa, 'WEDDING') }).birthday).toBeUndefined();
});

test('un numéro s’écrit du Sénégal ou de l’étranger', () => {
  expect(isPhone('77 555 01 23')).toBe(true);
  expect(isPhone('77 555 01')).toBe(false);
  expect(isPhone('+33 6 12 34 56 78')).toBe(true);
  expect(typedPhone('+33a6')).toBe('+336');
});
