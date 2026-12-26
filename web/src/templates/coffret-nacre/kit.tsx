import 'server-only';

import { join } from 'node:path';
import sharp from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { cropPhoto, loadFonts, ornament, WIDTH } from '../shared/draw';
import { posterFacts } from '../shared/facts';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { picture } from '../shared/picture';

export const COLORS = { rose: '#9c3350', silk: '#f9ebe7', paper: '#fffaf7', ink: '#4a2630', soft: '#7d545c', gold: '#96661f', line: '#d9ab6c' };
const { rose, soft, gold } = COLORS;
const FOLDER = 'coffret-nacre';

/** Le cadre ovale tel que dessiné, et le rectangle qui contient son ouverture. */
export const FRAME = { width: 1200, height: 1400, hole: { x: 226, y: 196, width: 748, height: 960 } };

/** L'ouverture du cadre, en blanc sur noir. */
export const holeMask = () => {
  const { hole } = FRAME;
  return sharp(join(process.cwd(), 'assets', FOLDER, 'masque.png')).extract({ left: hole.x, top: hole.y, width: hole.width, height: hole.height }).toColourspace('b-w');
};

/** La photo découpée à la forme de l'ouverture ; sans photo, un fond de nacre. */
async function cutPhoto(photo?: string) {
  const { width, height } = FRAME.hole;
  const picture = await (photo ? await cropPhoto(photo, width, height) : sharp(asset('nacre.jpg')).resize(width, height)).removeAlpha().toBuffer();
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

/** Ce que l'affiche et la vidéo partagent : la soie, le cadre ovale, la plaque de nacre, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number, photo?: string) {
  const facts = posterFacts(event);
  const { firstNames, religion } = facts;
  const [silk, nacre, frame, bismillah, fonts, portrait] = await Promise.all([
    ornament(`${FOLDER}/soie.jpg`), ornament(`${FOLDER}/nacre.jpg`), ornament(`${FOLDER}/cadre.png`), ornament('ivoire-et-or/bism.png', [gold, gold]), loadFonts(), photo ? cutPhoto(photo) : picture(`cadre ${FOLDER}`, () => cutPhoto()),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const { hole } = FRAME;

  return {
    ...facts, u, fonts,
    muslim: religion === 'MUSLIM',
    caps: { fontFamily: 'Jost', fontWeight: 500, letterSpacing: u(4), color: soft, textTransform: 'uppercase' as const },
    script: { fontFamily: 'Luxurious Script', color: rose },
    /** La soie rose poudré, et son filet d'or. */
    wall: (w: number, h: number) => (
      <div style={{ position: 'absolute', top: 0, left: 0, width: w, height: h, display: 'flex', backgroundColor: COLORS.silk, backgroundImage: `url(${silk})`, backgroundSize: `${u(768)}px ${u(768)}px` }}>
        <div style={{ position: 'absolute', top: u(24), left: u(24), width: w - u(48), height: h - u(48), border: `${u(2.5)}px solid ${COLORS.line}`, borderRadius: u(26) }} />
      </div>
    ),
    bismillah: (w: number) => <img src={bismillah} alt="" width={u(w)} height={u(w * 0.323)} />,
    /** Une plaque de nacre cerclée d'or. */
    plate: (node: string, size: number) => (
      <div style={{ display: 'flex', padding: u(5), borderRadius: u(size * 1.2), background: '#c9954c', boxShadow: `0 ${u(14)}px ${u(26)}px #5a203059` }}>
        <div style={{ display: 'flex', padding: u(4), borderRadius: u(size * 1.2), background: '#fff8ee' }}>
          <div style={{ display: 'flex', padding: `${u(size * 0.34)}px ${u(size * 0.95)}px ${u(size * 0.4)}px`, border: `${u(2)}px solid ${COLORS.line}`, borderRadius: u(size * 1.2), backgroundImage: `url(${nacre})`, backgroundSize: '100% 100%', fontFamily: 'Bodoni Moda', fontSize: u(size), lineHeight: 1.25, color: rose }}>{node}</div>
        </div>
      </div>
    ),
    /** Le cadre haut de `h`, sur la photo, ou sur la nacre et les initiales. `empty` : la vidéo glisse la photo derrière. */
    frame: (h: number, empty = false) => {
      const k = u(h) / FRAME.height;
      const inside = { position: 'absolute' as const, left: hole.x * k, top: hole.y * k };
      return (
        <div style={{ position: 'relative', display: 'flex', flexShrink: 0, width: FRAME.width * k, height: h * u(1) }}>
          {!empty && <img src={portrait} alt="" width={hole.width * k} height={hole.height * k} style={inside} />}
          {!empty && !photo && (
            <div style={{ ...inside, width: hole.width * k, height: hole.height * k, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Luxurious Script', fontSize: 290 * k, color: rose }}>
              {firstNames[0]![0]}
              {firstNames[1] && <div style={{ fontSize: 160 * k, color: gold, padding: `0 ${26 * k}px` }}>&</div>}
              {firstNames[1]?.[0]}
            </div>
          )}
          <img src={frame} alt="" width={FRAME.width * k} height={FRAME.height * k} style={{ position: 'absolute', left: 0, top: 0 }} />
        </div>
      );
    },
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="0 0 48 48"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} fill="none" stroke={rose} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  };
}

/** Un fichier du modèle, pour ffmpeg. */
export const asset = (name: string) => join(process.cwd(), 'assets', FOLDER, name);
