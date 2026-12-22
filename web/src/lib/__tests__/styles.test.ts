import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import styles from '../styles.json';

const shared = (name: string) => JSON.parse(readFileSync(new URL(`../../../../shared/${name}`, import.meta.url), 'utf8'));

test('les couleurs des styles sont les mêmes partout, et le serveur connaît chaque style', () => {
  expect(styles).toEqual(shared('styles.json'));
  expect(Object.keys(styles)).toEqual(shared('openapi.json').components.schemas.EventDetails.properties.style.enum);
});
