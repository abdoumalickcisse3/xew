import type { Preview } from '@/api';
import { WEB_URL } from '@/config/urls';

export type Piece = Preview['ready'][number];

/** La page d'aperçu, puis ce que le client reçoit en fichier. `version` change quand la fiche a pu changer : le téléphone redemande alors l'image. */
export const previewUrl = (token: string) => `${WEB_URL}/apercu/${token}`;
/** L'invitation en ligne, telle que les invités la reçoivent. */
export const invitationUrl = (slug: string) => `${WEB_URL}/i/${slug}`;
/** Ouvre WhatsApp avec le message déjà écrit. La personne choisit elle-même à qui l'envoyer. */
export const whatsappUrl = (message: string) => `https://wa.me/?text=${encodeURIComponent(message)}`;
const FILES = { STORY: 'story.png', PRINT: 'imprimee.png', VIDEO: 'annonce.mp4', GUEST_PDF: 'invitation.pdf' };
export type FilePiece = keyof typeof FILES;
export const isFile = (piece?: string): piece is FilePiece => piece !== undefined && Object.hasOwn(FILES, piece);
export const fileUrl = (token: string, piece: FilePiece, version: string) => `${previewUrl(token)}/${FILES[piece]}?v=${version}`;
/** L'image à montrer : l'affiche elle-même, ou la couverture du PDF ou de la vidéo, prête seulement quand le fichier l'est. */
export const imageUrl = (token: string, piece: FilePiece, version: string) => fileUrl(token, piece, version).replace(/\.(mp4|pdf)/, '.jpg');

const NAMES: Record<Piece, string> = { SITE: 'le site', STORY: 'l’affiche story', PRINT: 'l’affiche à imprimer', VIDEO: 'la vidéo d’annonce', GUEST_PDF: 'le PDF des invités' };

/** « La vidéo d’annonce et le PDF des invités arrivent bientôt. » */
export function comingSoon(later: Piece[]) {
  if (!later.length) return undefined;
  const names = later.map((p) => NAMES[p]);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names.at(-1)}` : names[0]!;
  return `${list.charAt(0).toUpperCase()}${list.slice(1)} ${names.length > 1 ? 'arrivent' : 'arrive'} bientôt.`;
}
