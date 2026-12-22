/** Lit l'en-tête « Range: bytes=0-499 ». Plusieurs morceaux à la fois : on envoie tout, la norme le permet. */
export function byteRange(header: string | null, size: number): { start: number; end: number } | 'invalid' | undefined {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!match || (!match[1] && !match[2])) return undefined;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start > end || start >= size ? 'invalid' : { start, end };
}
