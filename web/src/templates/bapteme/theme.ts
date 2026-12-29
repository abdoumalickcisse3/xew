import type { AlbumKind } from '../shared/souvenirs/steps';
import type { lettersOf } from '../shared/letters';

/** Toutes les mesures d'un thème sont prises sur l'image de l'affiche et de la vidéo. */
export const IMAGE = { width: 1080, height: 1920 };
/** Sur le site, la même image continue en haut et en bas pour remplir un téléphone. */
export const SCENE = { width: 1080, height: 2340 };
export const MARGIN = (SCENE.height - IMAGE.height) / 2;

/** La place laissée vide par l'image pour y écrire : de haut en bas, et la largeur au milieu. */
export type Zone = { top: number; bottom: number; width: number };

/**
 * Un modèle de baptême. Le site, l'affiche et la vidéo sont les mêmes pour tous : seuls changent la scène filmée,
 * les couleurs, l'écriture et les objets à toucher. Pour en ajouter un : un thème dans `themes.ts`, ses images dans
 * public/templates/bapteme/<id> et assets/bapteme/<id>, et son style dans shared/styles.json.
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
    /** Ce qui s'écrit sur la scène. */
    name: string; words: string;
  };
  zone: Zone;
  /** L'objet à toucher pour ouvrir l'invitation. */
  opening: { hint: string; x: number; y: number };
  /** La photo du bébé : ronde et posée sur la scène, ou dans l'arche dessinée, derrière ses fleurs (`cadre.webp`). */
  photo: { shape: 'medal'; x: number; y: number; r: number } | { shape: 'arch'; left: number; top: number; width: number; height: number };
  /** De combien l'image remonte pour laisser la place au programme, et où l'on écrit alors, sur l'affiche haute et sur la feuille A5. */
  tall: { lift: number; zone?: Zone };
  print: { lift: number; zone?: Zone };
  date: string;
  reply: string;
  album: AlbumKind;
};
