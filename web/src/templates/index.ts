import 'server-only';

import type { ReactNode } from 'react';
import type { PublicEvent } from '@/lib/api';
import { THEMES as BIRTHDAY_THEMES } from './anniversaire/themes';
import { THEMES as BAPTISM_THEMES } from './bapteme/themes';
import { CoffretNacre } from './coffret-nacre/CoffretNacre';
import { drawInvitation as coffretPoster } from './coffret-nacre/poster';
import { filmAnnouncement as coffretFilm } from './coffret-nacre/video';
import { EnveloppeDeLumiere } from './enveloppe-de-lumiere/EnveloppeDeLumiere';
import { drawInvitation as enveloppePoster } from './enveloppe-de-lumiere/poster';
import { filmAnnouncement as enveloppeFilm } from './enveloppe-de-lumiere/video';
import { IvoireEtOr } from './ivoire-et-or/IvoireEtOr';
import { drawInvitation as ivoirePoster } from './ivoire-et-or/poster';
import { filmAnnouncement as ivoireFilm } from './ivoire-et-or/video';
import { ManuscritEnlumine } from './manuscrit-enlumine/ManuscritEnlumine';
import { drawInvitation as manuscritPoster } from './manuscrit-enlumine/poster';
import { filmAnnouncement as manuscritFilm } from './manuscrit-enlumine/video';
import { Moucharabieh } from './moucharabieh/Moucharabieh';
import { drawInvitation as moucharabiehPoster } from './moucharabieh/poster';
import { filmAnnouncement as moucharabiehFilm } from './moucharabieh/video';
import { NoeudEmeraude } from './noeud-emeraude/NoeudEmeraude';
import { drawInvitation as noeudPoster } from './noeud-emeraude/poster';
import { filmAnnouncement as noeudFilm } from './noeud-emeraude/video';
import { NuitDesLanternes } from './nuit-des-lanternes/NuitDesLanternes';
import { drawInvitation as nuitPoster } from './nuit-des-lanternes/poster';
import { filmAnnouncement as nuitFilm } from './nuit-des-lanternes/video';
import { PortailBougainvilliers } from './portail-bougainvilliers/PortailBougainvilliers';
import { drawInvitation as portailPoster } from './portail-bougainvilliers/poster';
import { filmAnnouncement as portailFilm } from './portail-bougainvilliers/video';
import { PortesBordeaux } from './portes-bordeaux/PortesBordeaux';
import { drawInvitation as portesPoster } from './portes-bordeaux/poster';
import { filmAnnouncement as portesFilm } from './portes-bordeaux/video';
import { posterOf } from './tableau/poster';
import { siteOf } from './tableau/Site';
import type { Theme } from './tableau/theme';
import { filmOf } from './tableau/video';

/** Un modèle : son site, son affiche (qui sert aussi au PDF) et sa vidéo, tous remplis par la même fiche. */
export type Template = {
  Site: (props: { event: PublicEvent; preview?: boolean }) => ReactNode;
  drawInvitation: typeof ivoirePoster;
  filmAnnouncement: (event: PublicEvent, output: string, photo?: string) => Promise<void>;
  /** Vrai quand la vidéo montre la photo : une nouvelle photo demande alors une nouvelle vidéo. */
  photoInVideo: boolean;
  /** L'image de couverture de la vidéo : combien de secondes avant la fin l'invitation est complète. */
  coverFromEnd?: number;
};

const IVOIRE: Template = { Site: IvoireEtOr, drawInvitation: ivoirePoster, filmAnnouncement: ivoireFilm, photoInVideo: false };
type Templates = Partial<Record<NonNullable<PublicEvent['style']>, Template>>;
const WEDDINGS: Templates = {
  PORTES_BORDEAUX: { Site: PortesBordeaux, drawInvitation: portesPoster, filmAnnouncement: portesFilm, photoInVideo: true },
  ENVELOPPE_LUMIERE: { Site: EnveloppeDeLumiere, drawInvitation: enveloppePoster, filmAnnouncement: enveloppeFilm, photoInVideo: true },
  NOEUD_EMERAUDE: { Site: NoeudEmeraude, drawInvitation: noeudPoster, filmAnnouncement: noeudFilm, photoInVideo: true },
  PORTAIL_BOUGAINVILLIERS: { Site: PortailBougainvilliers, drawInvitation: portailPoster, filmAnnouncement: portailFilm, photoInVideo: true },
  COFFRET_NACRE: { Site: CoffretNacre, drawInvitation: coffretPoster, filmAnnouncement: coffretFilm, photoInVideo: true },
  NUIT_LANTERNES: { Site: NuitDesLanternes, drawInvitation: nuitPoster, filmAnnouncement: nuitFilm, photoInVideo: true },
  MOUCHARABIEH: { Site: Moucharabieh, drawInvitation: moucharabiehPoster, filmAnnouncement: moucharabiehFilm, photoInVideo: true },
  MANUSCRIT_ENLUMINE: { Site: ManuscritEnlumine, drawInvitation: manuscritPoster, filmAnnouncement: manuscritFilm, photoInVideo: true },
};

/** Les modèles du baptême et de l'anniversaire ne sont que des thèmes : un seul code les dessine tous. */
const dressed = <K extends string>(themes: Record<K, Theme>) => Object.fromEntries(
  Object.entries<Theme>(themes).map(([style, theme]) => [style, { Site: siteOf(theme), drawInvitation: posterOf(theme), filmAnnouncement: filmOf(theme), photoInVideo: true, coverFromEnd: 1 }]),
) as Record<K, Template>;
const BAPTISMS = dressed(BAPTISM_THEMES);
const BIRTHDAYS = dressed(BIRTHDAY_THEMES);

/** Chaque sorte de fête a ses modèles, et celui qui sert quand le style choisi n'est pas de la même sorte. Pas de ligne ici : pas encore de modèle. */
const PARTIES: Partial<Record<PublicEvent['type'], { models: Templates; usual: Template }>> = {
  WEDDING: { models: WEDDINGS, usual: IVOIRE },
  BAPTISM: { models: BAPTISMS, usual: BAPTISMS.TROUSSEAU_BRODE },
  BIRTHDAY: { models: BIRTHDAYS, usual: BIRTHDAYS.GATEAU_BOUGIES },
};

export const hasTemplate = ({ type }: Pick<PublicEvent, 'type'>) => type in PARTIES;

/** Le modèle du style choisi. Les styles qui ne sont que des couleurs prennent le modèle habituel de la fête. */
export function templateOf({ type, style }: Pick<PublicEvent, 'type' | 'style'>): Template {
  const { models, usual } = PARTIES[type] ?? PARTIES.WEDDING!;
  return (style && models[style]) || usual;
}
