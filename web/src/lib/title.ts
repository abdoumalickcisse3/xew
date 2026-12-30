import { wordsOf } from '@/templates/tableau/facts';
import type { PublicEvent } from './api';

/** Le titre d'une invitation : dans l'onglet, sous le lien partagé et dans le PDF. */
export const titleOf = (event: PublicEvent) =>
  event.type === 'BAPTISM' || event.type === 'BIRTHDAY' ? wordsOf(event).event : event.names.map((n) => n.split(' ')[0]).join(' & ');
