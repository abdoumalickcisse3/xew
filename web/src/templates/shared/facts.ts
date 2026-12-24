import type { Moment, PublicEvent } from '@/lib/api';
import { longDate, readableTime } from '@/lib/dates';
import { mapsUrl } from '@/lib/links';

/** Ce que tous les modèles lisent dans la fiche. Un modèle ne contient jamais le nom, la photo ou la date de quelqu'un. */
export function invitationFacts(event: PublicEvent) {
  const moments = byTime(event.moments);
  const main = moments.find((m) => m.main);
  // Le backend ne publie jamais une fiche sans date ni lieu.
  if (!main?.date || !main.place) throw new Error('Fiche incomplète');
  const firstNames = event.names.map((n) => n.split(' ')[0]!);
  const [cover, ...gallery] = event.photos;
  const { location } = event;
  return {
    moments, main, date: main.date, place: main.place, firstNames, title: firstNames.join(' & '),
    religion: event.religion ?? 'OTHER' as const,
    /** La première photo est celle de l'accueil, les autres font l'album. */
    cover, gallery, location,
    maps: mapsUrl(event),
    yango: location && `https://yango.com/adj/yango?end-lon=${location.lon}&end-lat=${location.lat}`,
  };
}

/** Du premier moment au dernier. Ceux sans date passent à la fin. */
export const byTime = (moments: Moment[]) => [...moments].sort((a, b) => `${a.date ?? '9'}${a.time ?? ''}`.localeCompare(`${b.date ?? '9'}${b.time ?? ''}`));
export const when = (m: Moment) => [m.date && longDate(m.date), m.time && readableTime(m.time)].filter(Boolean).join(' · ');
