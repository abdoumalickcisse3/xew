import type { encode } from 'uqr';

/** Un seul tracé pour tout le QR code : chaque case noire est un petit carré. */
export const qrPath = ({ data }: Pick<ReturnType<typeof encode>, 'data'>) => data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ''))).join('');
