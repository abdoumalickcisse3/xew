import type { Moment, PublicEvent } from '@/lib/api';
import { longDate, readableTime, shortDate, weekday } from '@/lib/dates';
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

/** Au-delà de quatre moments, l'affiche deviendrait illisible : le site garde le programme complet. */
const MOST = 4;

/** La fiche, avec ce qu'il faut pour la mettre en page sur une affiche ou dans une vidéo de 1080 de large. */
export function posterFacts(event: PublicEvent) {
  const facts = invitationFacts(event);
  const { moments, main, date, place, firstNames } = facts;
  const others = moments.filter((m) => m !== main);
  const shown = moments.length <= MOST ? moments : moments.filter((m) => m === main || others.indexOf(m) < MOST - 1);
  return {
    ...facts, shown,
    /** La taille d'un prénom seul sur sa ligne, ou des deux ensemble : un long prénom rétrécit au lieu de sortir du cadre. */
    nameSize: (largest: number, room = 860) => Math.min(largest, room / (0.46 * Math.max(...firstNames.map((n) => n.length)))),
    lineSize: (largest: number, room = 860) => Math.min(largest, room / (0.46 * (firstNames.join('').length + 2))),
    /** Le jour d'un moment, seulement quand ce n'est pas celui du mariage. */
    otherDay: (m: Moment) => (m.date && m.date !== date ? `${weekday(m.date)} ${shortDate(m.date)}` : undefined),
    /** Le lieu d'un moment, seulement quand ce n'est pas celui de la fête ou qu'il faut les distinguer. */
    ownPlace: (m: Moment) => (shown.some((o) => o.place && o.place !== place) ? m.place : undefined),
  };
}

/** Du premier moment au dernier. Ceux sans date passent à la fin. */
export const byTime = (moments: Moment[]) => [...moments].sort((a, b) => `${a.date ?? '9'}${a.time ?? ''}`.localeCompare(`${b.date ?? '9'}${b.time ?? ''}`));
export const when = (m: Moment) => [m.date && longDate(m.date), m.time && readableTime(m.time)].filter(Boolean).join(' · ');
