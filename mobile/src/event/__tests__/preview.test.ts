import { expect, test, vi } from 'vitest';

vi.mock('@/config/urls', () => ({ WEB_URL: 'https://xew.test' }));
const { comingSoon, posterUrl } = await import('../preview');

test('dit simplement ce qui n’est pas encore prêt', () => {
  expect(comingSoon([])).toBeUndefined();
  expect(comingSoon(['VIDEO'])).toBe('La vidéo d’annonce arrive bientôt.');
  expect(comingSoon(['SITE', 'VIDEO', 'GUEST_PDF'])).toBe('Le site, la vidéo d’annonce et le PDF des invités arrivent bientôt.');
});

test('une affiche a l’adresse de son aperçu', () => {
  expect(posterUrl('abc.def', 'PRINT', '7')).toBe('https://xew.test/apercu/abc.def/imprimee.png?v=7');
});
