import type { CSSProperties } from 'react';

/** Une onde de voix, dessinée. Toujours la même pour un même nombre de barres. */
export const Wave = ({ bars, moving = false }: { bars: number; moving?: boolean }) => (
  <span className={`wave${moving ? ' go' : ''}`}>
    {Array.from({ length: bars }, (_, i) => (
      <i key={i} style={{ '--h': (0.18 + 0.82 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53 + 1))).toFixed(2), '--d': `${((-i * 0.13) % 0.9).toFixed(2)}s` } as CSSProperties} />
    ))}
  </span>
);
