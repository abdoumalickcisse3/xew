import type { AlbumKind } from '../shared/souvenirs/steps';
import type { lettersOf } from '../shared/letters';

/** Toutes les mesures d'un thème sont prises sur l'image de l'affiche et de la vidéo. */
export const IMAGE = { width: 1080, height: 1920 };
/** Sur le site, la même image continue en haut et en bas pour remplir un téléphone. */
export const SCENE = { width: 1080, height: 2340 };
export const MARGIN = (SCENE.height - IMAGE.height) / 2;

/** La place laissée vide par l'image pour y écrire : de haut en bas, et la largeur au milieu. */
export type Zone = { top: number; bottom: number; width: number };

/** Ce que l'affiche change à la scène pour laisser la place au programme : de combien elle remonte, et où l'on écrit alors. `photoHeight` : ce qu'on voit encore du cadre, pour ne pas y cacher un visage. */
type Cut = { lift: number; zone?: Zone; head?: Zone; medal?: { x: number; y: number }; photoHeight?: number };

/**
 * Un modèle de baptême ou d'anniversaire. Le site, l'affiche et la vidéo sont les mêmes pour tous : seuls changent la
 * scène filmée, les couleurs, l'écriture et les objets à toucher. Pour en ajouter un : un thème dans `themes.ts`, ses
 * images dans public/templates/<id> et assets/<id>, et son style dans shared/styles.json.
 */
export type Theme = {
  /** Le dossier de ses images : `bapteme/grand-noeud`. */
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
    /** Ce qui s'écrit sur la scène. */
    name: string; words: string;
  };
  /** La scène est sombre : ce qui s'écrit sur les cartes claires prend leurs couleurs. */
  night?: boolean;
  /**
   * Comment les mots se posent. Sans rien : le prénom à la main, au milieu. `shirt` : le prénom en capitales et l'âge en
   * grand numéro. `paper` : la une d'un journal, avec son titre.
   */
  layout?: 'shirt' | 'paper';
  zone: Zone;
  /** Une deuxième place : au-dessus du maillot pour ceux qui invitent, sous la photo du journal pour la date. */
  head?: Zone;
  /** L'image de l'affiche, quand ce n'est pas la scène ouverte : les bougies y sont encore allumées. */
  poster?: string;
  /** L'objet à toucher pour ouvrir l'invitation. */
  opening: { hint: string; x: number; y: number };
  /** La photo : ronde et posée sur la scène, ou dans un cadre de l'image, sous ses bords (`cadre.webp`). `gray` : imprimée en noir et blanc. */
  photo: { shape: 'medal'; x: number; y: number; r: number } | { shape: 'arch'; left: number; top: number; width: number; height: number; gray?: boolean };
  /** L'affiche haute, et la feuille A5. */
  tall: Cut;
  print: Cut;
  date: string;
  reply: string;
  album: AlbumKind;
};
