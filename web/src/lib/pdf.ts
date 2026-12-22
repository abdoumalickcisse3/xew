/**
 * Un PDF d'une page : une image JPEG en pleine page, qui ouvre `link` quand on la touche.
 * Largeur fixe de 810 points, comme l'invitation de Mamadou et Fatou.
 */
export function imagePdf({ jpeg, width, height, title, link }: { jpeg: Buffer; width: number; height: number; title: string; link?: string }): Buffer {
  const w = 810;
  const h = Math.round((w * height) / width);
  const page = `q ${w} 0 0 ${h} 0 0 cm /Image Do Q`;
  const objects: (string | [string, Buffer])[] = [
    '<< /Type /Catalog /Pages 2 0 R /Lang (fr) /ViewerPreferences << /DisplayDocTitle true >> >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Image 5 0 R >> >> /Contents 4 0 R${link ? ' /Annots [7 0 R]' : ''} >>`,
    `<< /Length ${page.length} >>\nstream\n${page}\nendstream`,
    [`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg],
    `<< /Title ${text(title)} /Producer (Xew) >>`,
    ...(link ? [`<< /Type /Annot /Subtype /Link /Rect [0 0 ${w} ${h}] /Border [0 0 0] /A << /S /URI /URI ${uri(link)} >> >>`] : []),
  ];

  const parts: Buffer[] = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
  let size = parts[0]!.length;
  const add = (b: Buffer) => { parts.push(b); size += b.length; };
  const offsets = objects.map((object, i) => {
    const at = size;
    const [head, stream] = typeof object === 'string' ? [object] : object;
    add(Buffer.from(`${i + 1} 0 obj\n${head}\n`, 'latin1'));
    if (stream) { add(Buffer.from('stream\n')); add(stream); add(Buffer.from('\nendstream\n')); }
    add(Buffer.from('endobj\n'));
    return at;
  });
  const start = size;
  add(Buffer.from(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${start}\n%%EOF\n`));
  return Buffer.concat(parts);
}

/** Un texte PDF en UTF-16 : les accents et tous les noms passent. */
const text = (s: string) => `<FEFF${[...Array(s.length).keys()].map((i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('')}>`;
const uri = (s: string) => `(${encodeURI(s).replace(/[\\()]/g, '\\$&')})`;
