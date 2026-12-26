import type { AlbumKind } from '../shared/souvenirs/steps';
import type { lettersOf } from '../shared/letters';

/** La scène de chaque modèle est filmée sur 1080 × 2340 : toutes les mesures d'un thème sont prises dessus. */
export const SCENE = { width: 1080, height: 2340 };

/**
 * Un modèle de baptême. Le site, l'affiche et la vidéo sont les mêmes pour tous : seuls changent la scène filmée,
 * les couleurs, l'écriture et les objets à toucher. Pour en ajouter un, il suffit d'un fichier comme `calebasse.ts`,
 * de ses images dans public/templates/bapteme/<id> et assets/bapteme/<id>, et de son style dans shared/styles.json.
 */
export type Theme = {
  id: string;
  /** L'écriture des prénoms et des titres. */
  font: Parameters<typeof lettersOf>[1];
  /** Une écriture fine paraît petite : on l'agrandit d'autant partout. */
  grow: number;
  colors: {
    /** Le papier, et ce qui s'écrit dessus. */
    back: string; text: string; soft: string; title: string;
    /** Les cartes. */
    card: string; ink: string; faint: string; accent: string; line: string;
    /** Les boutons. */
    key: string; onKey: string;
    /** La pastille de la date, sur l'affiche et la vidéo. */
    badge: string; onBadge: string;
    /** Ce qui s'écrit sur la scène, et le voile de couleur dessous qui le rend lisible. */
    name: string; words: string; glow: string;
  };
  /** Où s'écrivent les prénoms sur la scène, de haut en bas. */
  zone: { top: number; bottom: number };
  /** Ce qu'on garde quand l'écran est moins haut que la scène : 0 garde le haut, 1 garde le bas. */
  anchor: number;
  /** L'objet à toucher pour ouvrir l'invitation. */
  opening: { hint: string; x: number; y: number };
  /** La photo du bébé, ronde, posée dans la scène sur l'affiche et la vidéo. */
  medal: { x: number; y: number; r: number };
  /** La bande de la scène gardée sur une affiche haute, et sur une feuille A5. */
  crop: { tall: number; print: number };
  date: string;
  reply: string;
  album: AlbumKind;
};
