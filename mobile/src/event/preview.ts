import type { Preview } from '@/api';
import { WEB_URL } from '@/config/urls';

export type Piece = Preview['ready'][number];

/** La page d'aperçu, puis les affiches en image. `version` change quand la fiche a pu changer : le téléphone redemande alors l'affiche. */
export const previewUrl = (token: string) => `${WEB_URL}/apercu/${token}`;
export const posterUrl = (token: string, piece: 'STORY' | 'PRINT', version: string) => `${previewUrl(token)}/${piece === 'STORY' ? 'story' : 'imprimee'}.png?v=${version}`;

const NAMES: Record<Piece, string> = { SITE: 'le site', STORY: 'l’affiche story', PRINT: 'l’affiche à imprimer', VIDEO: 'la vidéo d’annonce', GUEST_PDF: 'le PDF des invités' };

/** « La vidéo d’annonce et le PDF des invités arrivent bientôt. » */
export function comingSoon(later: Piece[]) {
  if (!later.length) return undefined;
  const names = later.map((p) => NAMES[p]);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names.at(-1)}` : names[0]!;
  return `${list.charAt(0).toUpperCase()}${list.slice(1)} ${names.length > 1 ? 'arrivent' : 'arrive'} bientôt.`;
}
