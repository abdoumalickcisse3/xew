import type { PublicEvent } from '@/lib/api';
import { byTime } from '../facts';

/** Où en est la journée. Un moment dure jusqu'au suivant ; avant le premier, on annonce celui qui vient. L'heure de Dakar est l'heure universelle. */
export function liveMoments({ moments }: Pick<PublicEvent, 'moments'>, at = new Date()) {
  const start = moments.find((m) => m.main)!.date!;
  const days = byTime(moments).filter((m) => m.date && m.date >= start);
  const clock = at.toISOString().slice(0, 16);
  const begun = days.findLastIndex((m) => `${m.date}T${m.time ?? '00:00'}` <= clock);
  const i = Math.max(0, begun);
  return { now: days[i]!, started: begun >= 0, next: days[i + 1] };
}
