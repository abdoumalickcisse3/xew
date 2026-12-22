import { expect, test } from 'vitest';
import { displayPhone, formatPhone, nationalDigits } from '../phone';

test('un numéro se lit pareil, tapé, collé ou rempli par le téléphone', () => {
  for (const n of ['771234567', '77 123 45 67', '+221 77 123 45 67', '00221771234567']) expect(nationalDigits(n)).toBe('771234567');
  expect(nationalDigits('7712345678')).toBe('771234567');
});

test('le numéro s’espace pendant qu’on le tape', () => {
  expect(['', '7', '77', '771', '771234', '771234567'].map(formatPhone)).toEqual(['', '7', '77', '77 1', '77 123 4', '77 123 45 67']);
});

test('un numéro étranger garde son indicatif', () => {
  expect(displayPhone('+221771234567')).toBe('77 123 45 67');
  expect(displayPhone('+33612345678')).toBe('+33612345678');
});
