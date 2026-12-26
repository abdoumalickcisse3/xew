import type { PublicEvent } from '@/lib/api';

/** Ceux qui reçoivent : « un mot pour les mariés », ou « pour la famille ». */
export const hostsOf = (type: PublicEvent['type'] = 'WEDDING') => (type === 'WEDDING' ? 'les mariés' : 'la famille');
