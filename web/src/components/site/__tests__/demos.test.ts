import { expect, test } from 'vitest';
import { conversation, demoNames } from '../demos';

test('chaque démo va jusqu’à l’invitation', () => {
  for (const { key } of demoNames) {
    const beats = conversation(key);
    expect(beats.at(-1)).toMatchObject({ step: { card: expect.any(String) }, done: 5 });
    expect(beats.map((b) => b.done)).toEqual(beats.map((b) => b.done).toSorted((a, b) => a - b));
  }
});

test('la date cochée remplace celle de l’exemple', () => {
  const steps = conversation('mariage', 'Samedi 5 juin 2027').map((b) => b.step);
  expect(steps).toContainEqual({ fact: 'cal', text: 'Samedi 5 juin 2027' });
  expect(steps.at(-1)).toMatchObject({ date: 'Samedi 5 juin 2027' });
  expect(JSON.stringify(steps)).not.toContain('10 avril');
});
