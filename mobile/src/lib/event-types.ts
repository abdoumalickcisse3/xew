import type { IconName } from '@/components/Icon';
import type { Clip } from '@/components/voice';

export const EVENT_TYPES: { slug: string; name: string; icon: IconName; clip: Clip }[] = [
  { slug: 'mariage', name: 'Mariage', icon: 'ring', clip: 'mariage' },
  { slug: 'bapteme', name: 'Baptême', icon: 'baby', clip: 'bapteme' },
  { slug: 'anniversaire', name: 'Anniversaire', icon: 'cake', clip: 'anniversaire' },
  { slug: 'sur-mesure', name: 'Sur mesure', icon: 'star', clip: 'sur-mesure' },
];
