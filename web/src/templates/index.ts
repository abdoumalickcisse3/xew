import 'server-only';

import type { ReactNode } from 'react';
import type { PublicEvent } from '@/lib/api';
import { IvoireEtOr } from './ivoire-et-or/IvoireEtOr';
import { drawInvitation as ivoirePoster } from './ivoire-et-or/poster';
import { filmAnnouncement as ivoireFilm } from './ivoire-et-or/video';
import { PortesBordeaux } from './portes-bordeaux/PortesBordeaux';
import { drawInvitation as portesPoster } from './portes-bordeaux/poster';
import { filmAnnouncement as portesFilm } from './portes-bordeaux/video';

/** Un modèle de mariage : son site, son affiche (qui sert aussi au PDF) et sa vidéo, tous remplis par la même fiche. */
export type Template = {
  Site: (props: { event: PublicEvent; preview?: boolean }) => ReactNode;
  drawInvitation: typeof ivoirePoster;
  filmAnnouncement: (event: PublicEvent, output: string, photo?: string) => Promise<void>;
  /** Vrai quand la vidéo montre la photo : une nouvelle photo demande alors une nouvelle vidéo. */
  photoInVideo: boolean;
};

const IVOIRE: Template = { Site: IvoireEtOr, drawInvitation: ivoirePoster, filmAnnouncement: ivoireFilm, photoInVideo: false };
const TEMPLATES: Partial<Record<NonNullable<PublicEvent['style']>, Template>> = {
  PORTES_BORDEAUX: { Site: PortesBordeaux, drawInvitation: portesPoster, filmAnnouncement: portesFilm, photoInVideo: true },
};

/** Le modèle du style choisi. Les styles qui ne sont que des couleurs prennent « Ivoire et or ». */
export const templateOf = ({ style }: PublicEvent): Template => (style && TEMPLATES[style]) || IVOIRE;
