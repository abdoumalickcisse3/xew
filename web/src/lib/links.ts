import type { PublicEvent } from './api';

/** L'adresse que les invités ouvrent. */
export const siteUrl = (event: PublicEvent) => `${process.env.XEW_WEB_URL ?? 'http://localhost:3000'}/i/${event.slug}`;
/** L'itinéraire vers la fête, quand le client a donné la position du lieu. */
export const mapsUrl = ({ location }: PublicEvent) => (location ? `https://www.google.com/maps?daddr=${location.lat},${location.lon}` : undefined);
