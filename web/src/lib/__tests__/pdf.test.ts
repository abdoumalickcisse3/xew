import { expect, test } from 'vitest';
import { imagePdf } from '../pdf';

const jpeg = Buffer.from([0xff, 0xd8, 0x00, 0xff, 0xd9]);

test('chaque objet du PDF est à la place annoncée', () => {
  const pdf = imagePdf({ jpeg, width: 1620, height: 2880, title: 'Khady & Aïssatou', link: 'https://xew.test/i/a(b)' }).toString('latin1');
  const offsets = [...pdf.matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  expect(offsets).toHaveLength(7);
  offsets.forEach((o, i) => expect(pdf.slice(o, o + 7)).toBe(`${i + 1} 0 obj`));
  expect(pdf.slice(Number(pdf.match(/startxref\n(\d+)/)![1])).startsWith('xref')).toBe(true);
  expect(pdf).toContain('/MediaBox [0 0 810 1440]');
  expect(pdf).toContain('/URI (https://xew.test/i/a\\(b\\))');
});

test('sans adresse, rien à toucher', () => {
  expect(imagePdf({ jpeg, width: 1, height: 1, title: '' }).toString('latin1')).not.toContain('/Annot');
});
