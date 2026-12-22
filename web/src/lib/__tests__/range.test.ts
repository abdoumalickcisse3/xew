import { expect, test } from 'vitest';
import { byteRange } from '../range';

test('un morceau de vidéo', () => {
  expect(byteRange('bytes=0-1', 100)).toEqual({ start: 0, end: 1 });
  expect(byteRange('bytes=40-', 100)).toEqual({ start: 40, end: 99 });
  expect(byteRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 });
  expect(byteRange('bytes=90-500', 100)).toEqual({ start: 90, end: 99 });
});

test('une demande impossible, et pas de demande du tout', () => {
  expect(byteRange('bytes=100-', 100)).toBe('invalid');
  expect(byteRange('bytes=9-3', 100)).toBe('invalid');
  expect(byteRange('bytes=0-1,5-9', 100)).toBeUndefined();
  expect(byteRange(null, 100)).toBeUndefined();
});
