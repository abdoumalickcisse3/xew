import type { ReactNode } from 'react';
import type { Moment, PublicEvent } from '@/lib/api';
import { BERCEAU_LUNE } from '@/templates/bapteme/berceau-lune';
import { CALEBASSE } from '@/templates/bapteme/calebasse';
import { posterOf } from '@/templates/bapteme/poster';
import { VOILE_FLEURI } from '@/templates/bapteme/voile-fleuri';
import { drawInvitation as coffret } from '@/templates/coffret-nacre/poster';
import { drawInvitation as enveloppe } from '@/templates/enveloppe-de-lumiere/poster';
import { drawInvitation as ivoire } from '@/templates/ivoire-et-or/poster';
import { drawInvitation as manuscrit } from '@/templates/manuscrit-enlumine/poster';
import { drawInvitation as moucharabieh } from '@/templates/moucharabieh/poster';
import { drawInvitation as noeud } from '@/templates/noeud-emeraude/poster';
import { drawInvitation as nuit } from '@/templates/nuit-des-lanternes/poster';
import { drawInvitation as portail } from '@/templates/portail-bougainvilliers/poster';
import { drawInvitation as portes } from '@/templates/portes-bordeaux/poster';

const POSTERS = {
  BISMILLAH_OR: ivoire, PORTES_BORDEAUX: portes, ENVELOPPE_LUMIERE: enveloppe, NOEUD_EMERAUDE: noeud, PORTAIL_BOUGAINVILLIERS: portail,
  COFFRET_NACRE: coffret, NUIT_LANTERNES: nuit, MOUCHARABIEH: moucharabieh, MANUSCRIT_ENLUMINE: manuscrit,
  CALEBASSE: posterOf(CALEBASSE), BERCEAU_LUNE: posterOf(BERCEAU_LUNE), VOILE_FLEURI: posterOf(VOILE_FLEURI),
};
export const STYLES = Object.keys(POSTERS) as (keyof typeof POSTERS)[];

type Sheet = { type?: PublicEvent['type']; baby?: PublicEvent['baby']; religion: PublicEvent['religion']; names: string[]; moments: Moment[]; site: boolean };

/** L'affiche d'un modèle, dessinée sur 1080 de large, rendue sous forme d'éléments React et non d'image. */
export async function draw(style: keyof typeof POSTERS, sheet: Sheet): Promise<ReactNode> {
  const event = { type: 'WEDDING', ...sheet, slug: 'apercu', style, photos: [], memories: [], words: [], story: [], dress: [], keepsMemories: false, openToGuests: false, phase: 'BEFORE' } as unknown as PublicEvent;
  const response = await POSTERS[style](event, { width: 1080, height: 1920 }, undefined, {});
  return (response as unknown as { element: ReactNode }).element;
}
