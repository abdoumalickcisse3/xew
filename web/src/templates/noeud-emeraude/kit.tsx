import 'server-only';

import { join } from 'node:path';
import sharp from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { cropPhoto, loadFonts, ornament, WIDTH } from '../shared/draw';
import { posterFacts } from '../shared/facts';
import { MOMENT_PATHS, momentKind } from '../shared/moments';

export const COLORS = { night: '#062a1e', green: '#0b3b2a', gold: '#dcb469', shine: '#f6dfa6', pale: '#dfe9da', ivory: '#fbf5e6', ink: '#1d382c', bronze: '#7d561b', ribbonInk: '#3d2705' };
const { gold, shine, green } = COLORS;
const FOLDER = 'noeud-emeraude';

/** Le cadre d'or tel que dessiné, et le rectangle qui contient son ouverture. */
export const FRAME = { width: 1200, height: 1400, hole: { x: 210, y: 200, width: 780, height: 980 } };

/** L'ouverture du cadre, en blanc sur noir. */
export const holeMask = () => {
  const { hole } = FRAME;
  return sharp(join(process.cwd(), 'assets', FOLDER, 'masque.png')).extract({ left: hole.x, top: hole.y, width: hole.width, height: hole.height }).toColourspace('b-w');
};

/** La photo découpée à la forme de l'ouverture. */
async function cutPhoto(photo: string) {
  const { width, height } = FRAME.hole;
  const picture = await (await cropPhoto(photo, width, height)).removeAlpha().toBuffer();
  const cut = await sharp(picture).joinChannel(await holeMask().raw().toBuffer(), { raw: { width, height, channels: 1 } }).png().toBuffer();
  return `data:image/png;base64,${cut.toString('base64')}`;
}

/** Le tour de l'ouverture, pris sur l'écran déjà dessiné : la photo de la vidéo glisse derrière et ne se voit que dans le cadre. */
export async function windowOf(screen: string, { x, y, width, height }: typeof FRAME.hole) {
  const { hole } = FRAME;
  const around = sharp(asset('cadre.png')).extract({ left: hole.x, top: hole.y, width, height }).ensureAlpha().extractChannel(3).raw().toBuffer();
  const [mask, frame, picture] = await Promise.all([holeMask().raw().toBuffer(), around, sharp(screen).extract({ left: x, top: y, width, height }).removeAlpha().toBuffer()]);
  const alpha = mask.map((inside, i) => Math.max(255 - inside, frame[i]!));
  return sharp(picture).joinChannel(Buffer.from(alpha), { raw: { width, height, channels: 1 } }).png();
}

/** Ce que l'affiche et la vidéo partagent : la soie, le cadre, le ruban, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number, photo?: string) {
  const facts = posterFacts(event);
  const { firstNames, religion } = facts;
  const [silk, frame, ribbon, bismillah, fonts, portrait] = await Promise.all([
    ornament(`${FOLDER}/soie.png`), ornament(`${FOLDER}/cadre.png`), ornament(`${FOLDER}/bande.png`), ornament('ivoire-et-or/bism.png', [gold, shine]), loadFonts(), photo && cutPhoto(photo),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const { hole } = FRAME;

  return {
    ...facts, u, fonts,
    muslim: religion === 'MUSLIM',
    caps: { fontFamily: 'Forum', letterSpacing: u(4), color: gold, textTransform: 'uppercase' as const },
    script: { fontFamily: 'Alex Brush', color: shine },
    silk: (w: number, h: number) => <div style={{ position: 'absolute', top: 0, left: 0, width: w, height: h, backgroundColor: green, backgroundImage: `url(${silk})`, backgroundSize: `${u(512)}px ${u(768)}px` }} />,
    bismillah: (w: number) => <img src={bismillah} alt="" width={u(w)} height={u(w * 0.323)} />,
    /** Un mot sur le ruban de satin, qui traverse toute la largeur. */
    ribbon: (h: number, node: string, size: number) => (
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width, height: u(h) }}>
        <img src={ribbon} alt="" width={u(1200)} height={u(h)} style={{ position: 'absolute', left: u(-60), top: 0 }} />
        <div style={{ display: 'flex', paddingBottom: u(h * 0.05), fontFamily: 'Forum', fontSize: u(size), color: COLORS.ribbonInk }}>{node}</div>
      </div>
    ),
    /** Le cadre haut de `h`, sur la photo ou sur les initiales. `empty` : la vidéo glisse la photo derrière. */
    frame: (h: number, empty = false) => {
      const k = u(h) / FRAME.height;
      const inside = { position: 'absolute' as const, left: hole.x * k, top: hole.y * k };
      return (
        <div style={{ position: 'relative', display: 'flex', flexShrink: 0, width: FRAME.width * k, height: h * u(1) }}>
          {!empty && portrait && <img src={portrait} alt="" width={hole.width * k} height={hole.height * k} style={inside} />}
          {!empty && !portrait && (
            <div style={{ ...inside, width: hole.width * k, height: hole.height * k, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Alex Brush', fontSize: 235 * k, color: shine }}>
              {firstNames[0]![0]}
              {firstNames[1] && <div style={{ fontSize: 120 * k, color: gold, padding: `0 ${16 * k}px` }}>&</div>}
              {firstNames[1]?.[0]}
            </div>
          )}
          <img src={frame} alt="" width={FRAME.width * k} height={FRAME.height * k} style={{ position: 'absolute', left: 0, top: 0 }} />
        </div>
      );
    },
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="0 0 48 48"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} fill="none" stroke={gold} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  };
}

/** Un fichier du modèle, pour ffmpeg. */
export const asset = (name: string) => join(process.cwd(), 'assets', FOLDER, name);
