import type { PublicEvent } from '@/lib/api';

/** Ceux qui reçoivent : « un mot pour les mariés », « pour la famille », ou pour la personne fêtée. */
export const hostsOf = ({ type, names }: Partial<Pick<PublicEvent, 'type' | 'names'>> = {}) =>
  type === 'BAPTISM' || type === 'OTHER' ? 'la famille' : type === 'BIRTHDAY' ? names?.join(' et ') || 'la famille' : 'les mariés';
