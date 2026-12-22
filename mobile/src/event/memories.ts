import type { EventResponse, MemoryPhoto } from '@/api';

export type Moment = MemoryPhoto['moment'];
export const MOMENTS: readonly [Moment, string][] = [['BEFORE', 'Avant'], ['DURING', 'Pendant'], ['AFTER', 'Après']];
/** La même limite que le serveur. */
export const MAX_MEMORIES = 200;

/** Aujourd'hui, une nouvelle photo est sans doute de ce moment-là. */
export function momentOf(details: EventResponse['details'], today: string): Moment {
  const date = details.moments?.find((m) => m.main)?.date;
  if (!date || today < date) return 'BEFORE';
  return today === date ? 'DURING' : 'AFTER';
}

export const photoCount = (n: number) => (n === 0 ? 'Aucune photo' : n === 1 ? '1 photo' : `${n} photos`);
