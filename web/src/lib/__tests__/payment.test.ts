import { expect, test } from 'vitest';
import { fcfa, included } from '../payment';

test('la formule se lit comme dans l’application', () => {
  expect(included({ deliverables: ['GUEST_PDF', 'VIDEO'], memories: false })).toBe('Vidéo d’annonce + PDF pour les invités');
  expect(included({ deliverables: ['SITE'], memories: true })).toBe('Site, vidéo, affiche et PDF, avec les souvenirs');
  expect(fcfa(60000)).toBe('60 000 FCFA');
});
