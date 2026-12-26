import 'server-only';

import { join } from 'node:path';
import sharp from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { cropPhoto, loadFonts, ornament, WIDTH } from '../shared/draw';
import { posterFacts } from '../shared/facts';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { picture } from '../shared/picture';

export const COLORS = { pink: '#a80f52', lime: '#f9eee0', paper: '#fffaf2', ink: '#40241f', soft: '#735048', blue: '#123f8c', leaf: '#1f4a39', gold: '#a8752a' };
const { pink, soft, leaf } = COLORS;
const FOLDER = 'portail-bougainvilliers';

/** La fenêtre fleurie telle que dessinée, et le rectangle qui contient son ouverture. */
export const FRAME = { width: 1200, height: 1400, hole: { x: 220, y: 190, width: 760, height: 1015 } };

/** L'ouverture du cadre, en blanc sur noir. */
export const holeMask = () => {
  const { hole } = FRAME;
  return sharp(join(process.cwd(), 'assets', FOLDER, 'masque.png')).extract({ left: hole.x, top: hole.y, width: hole.width, height: hole.height }).toColourspace('b-w');
};

/** La photo découpée à la forme de l'ouverture ; sans photo, le jardin. */
async function cutPhoto(photo?: string) {
  const { width, height } = FRAME.hole;
  const picture = await (photo ? await cropPhoto(photo, width, height) : sharp(asset('jardin.jpg')).resize(width, height, { position: 'bottom' })).removeAlpha().toBuffer();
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

/** Ce que l'affiche et la vidéo partagent : l'enduit, la fenêtre, la plaque de rue, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number, photo?: string) {
  const facts = posterFacts(event);
  const { firstNames, religion } = facts;
  const [plaster, shade, frame, bismillah, fonts, portrait] = await Promise.all([
    ornament(`${FOLDER}/enduit.jpg`), ornament(`${FOLDER}/ombre.png`), ornament(`${FOLDER}/cadre.png`), ornament('ivoire-et-or/bism.png', [leaf, leaf]), loadFonts(), photo ? cutPhoto(photo) : picture(`cadre ${FOLDER}`, () => cutPhoto()),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const { hole } = FRAME;

  return {
    ...facts, u, fonts,
    muslim: religion === 'MUSLIM',
    caps: { fontFamily: 'Jost', fontWeight: 500, letterSpacing: u(4), color: soft, textTransform: 'uppercase' as const },
    script: { fontFamily: 'Imperial Script', color: pink },
    /** Le mur à la chaux, sous l'ombre des palmes. */
    wall: (w: number, h: number) => (
      <div style={{ position: 'absolute', top: 0, left: 0, width: w, height: h, display: 'flex', overflow: 'hidden', backgroundColor: COLORS.lime, backgroundImage: `url(${plaster})`, backgroundSize: `${u(768)}px ${u(768)}px` }}>
        <img src={shade} alt="" width={w * 1.15} height={w * 1.84} style={{ position: 'absolute', right: 0, top: 0 }} />
      </div>
    ),
    bismillah: (w: number) => <img src={bismillah} alt="" width={u(w)} height={u(w * 0.323)} />,
    /** Une plaque de rue en émail bleu, comme à Gorée. */
    plate: (node: string, size: number) => (
      <div style={{ display: 'flex', padding: u(9), borderRadius: u(16), background: '#174898', boxShadow: `0 ${u(14)}px ${u(26)}px #40140f73` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(size * 0.55), padding: `${u(size * 0.3)}px ${u(size * 0.5)}px ${u(size * 0.36)}px`, border: `${u(5)}px solid #ffffff`, borderRadius: u(9), background: 'linear-gradient(180deg, #1f57b2, #103a82)' }}>
          <div style={{ width: u(14), height: u(14), borderRadius: u(7), background: '#c9ced8' }} />
          <div style={{ fontFamily: 'Gilda Display', fontSize: u(size), lineHeight: 1.25, color: '#ffffff' }}>{node}</div>
          <div style={{ width: u(14), height: u(14), borderRadius: u(7), background: '#c9ced8' }} />
        </div>
      </div>
    ),
    /** La fenêtre haute de `h`, sur la photo, ou sur le jardin et les initiales. `empty` : la vidéo glisse la photo derrière. */
    frame: (h: number, empty = false) => {
      const k = u(h) / FRAME.height;
      const inside = { position: 'absolute' as const, left: hole.x * k, top: hole.y * k };
      return (
        <div style={{ position: 'relative', display: 'flex', flexShrink: 0, width: FRAME.width * k, height: h * u(1) }}>
          {!empty && <img src={portrait} alt="" width={hole.width * k} height={hole.height * k} style={inside} />}
          {!empty && !photo && (
            <div style={{ ...inside, width: hole.width * k, height: hole.height * k, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: 330 * k, fontFamily: 'Imperial Script', fontSize: 245 * k, color: pink, textShadow: `0 0 ${24 * k}px #ffffff, 0 0 ${44 * k}px #ffffff` }}>
              {firstNames[0]![0]}
              {firstNames[1] && <div style={{ fontSize: 125 * k, color: pink, padding: `0 ${16 * k}px` }}>&</div>}
              {firstNames[1]?.[0]}
            </div>
          )}
          <img src={frame} alt="" width={FRAME.width * k} height={FRAME.height * k} style={{ position: 'absolute', left: 0, top: 0 }} />
        </div>
      );
    },
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="0 0 48 48"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} fill="none" stroke={pink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  };
}

/** Un fichier du modèle, pour ffmpeg. */
export const asset = (name: string) => join(process.cwd(), 'assets', FOLDER, name);
