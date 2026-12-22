import { expect, test } from 'vitest';
import { fromBase64, toBase64, toPcm } from '../pcm';

test('un micro à 48 000 est ramené à 16 000, sans dépasser 16 bits', () => {
  const { pcm, peak } = toPcm(new Float32Array(1920).fill(2), 48_000);
  expect(pcm).toHaveLength(640);
  expect(pcm[0]).toBe(32767);
  expect(peak).toBe(1);
});

test('un micro déjà à 16 000 garde ses mesures', () => {
  expect([...toPcm(new Float32Array([0, 0.5, -0.5]), 16_000).pcm]).toEqual([0, 16383, -16383]);
});

test('le son fait l’aller-retour jusqu’à Google sans changer', () => {
  const pcm = new Int16Array([0, 1, -1, 32767, -32768]);
  expect([...fromBase64(toBase64(pcm))]).toEqual([...pcm]);
});
