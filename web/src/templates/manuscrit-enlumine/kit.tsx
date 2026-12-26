import 'server-only';

import { join } from 'node:path';
import sharp from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { cropPhoto, loadFonts, ornament, WIDTH } from '../shared/draw';
import { posterFacts } from '../shared/facts';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { picture } from '../shared/picture';

export const COLORS = { lapis: '#16307c', deep: '#0f225c', cream: '#fffaf0', ink: '#2f2418', soft: '#6d5a42', red: '#a8361a', brass: '#8a5a17', gold: '#e6bd6c', line: '#c4934a' };
const { lapis, deep, soft, brass, gold, line } = COLORS;
const FOLDER = 'manuscrit-enlumine';

/** L'arche telle que dessinée, et le rectangle qui contient son ouverture. */
export const FRAME = { width: 1200, height: 1400, hole: { x: 203, y: 162, width: 794, height: 1040 } };

/** L'ouverture du cadre, en blanc sur noir. */
export const holeMask = () => {
  const { hole } = FRAME;
  return sharp(join(process.cwd(), 'assets', FOLDER, 'masque.png')).extract({ left: hole.x, top: hole.y, width: hole.width, height: hole.height }).toColourspace('b-w');
};

/** La photo découpée à la forme de l'ouverture ; sans photo, une page de rinceaux d'or. */
async function cutPhoto(photo?: string) {
  const { width, height } = FRAME.hole;
  const picture = await (photo ? await cropPhoto(photo, width, height) : sharp(asset('fond.jpg')).resize(width, height)).removeAlpha().toBuffer();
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

/** On écarte les mots nous-mêmes : dans une image, l'espace de ces écritures est trop étroite. */
export const spaced = (text: string, gap: number, justifyContent = 'center', flexWrap: 'wrap' | 'nowrap' = 'wrap') => (
  <div style={{ display: 'flex', flexWrap, justifyContent, columnGap: gap }}>{text.split(' ').map((word, i) => <div key={i}>{word}</div>)}</div>
);

/** Ce que l'affiche et la vidéo partagent : le parchemin, l'arche enluminée, le cartouche de lapis, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number, photo?: string) {
  const facts = posterFacts(event);
  const { firstNames, religion } = facts;
  const muslim = religion === 'MUSLIM';
  const [page, pattern, frame, bismillah, fonts, portrait] = await Promise.all([
    ornament(`${FOLDER}/page.jpg`), ornament(`${FOLDER}/fond.jpg`), ornament(`${FOLDER}/cadre.png`), ornament('ivoire-et-or/bism.png', [lapis, lapis]), loadFonts(), photo ? cutPhoto(photo) : picture(`cadre ${FOLDER}`, () => cutPhoto()),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const { hole } = FRAME;

  return {
    ...facts, u, fonts,
    muslim,
    caps: { fontFamily: 'Jost', fontWeight: 500, letterSpacing: u(4), color: soft, textTransform: 'uppercase' as const },
    script: { fontFamily: 'Italianno', color: lapis },
    /** Le parchemin, dans une bordure de rinceaux d'or sur lapis et ses filets. */
    page: (w: number, h: number) => (
      <div style={{ position: 'absolute', top: 0, left: 0, width: w, height: h, display: 'flex', backgroundColor: lapis, backgroundImage: `url(${pattern})`, backgroundSize: `${u(270)}px ${u(353)}px` }}>
        <img src={page} alt="" width={w - u(92)} height={h - u(92)} style={{ position: 'absolute', top: u(46), left: u(46), objectFit: 'cover', border: `${u(5)}px solid ${line}` }} />
        <div style={{ position: 'absolute', top: u(60), left: u(60), width: w - u(120), height: h - u(120), border: `${u(2)}px solid ${lapis}` }} />
      </div>
    ),
    bismillah: (w: number) => <img src={bismillah} alt="" width={u(w)} height={u(w * 0.323)} />,
    /** Un cartouche de lapis, bordé d'or. */
    plate: (node: string, size: number) => (
      <div style={{ display: 'flex', padding: u(5), borderRadius: u(size * 0.75), background: line, boxShadow: `0 ${u(8)}px ${u(18)}px #5a3a1a66` }}>
        <div style={{ display: 'flex', padding: u(6), borderRadius: u(size * 0.68), background: deep }}>
          <div style={{ display: 'flex', padding: `${u(size * 0.26)}px ${u(size * 0.9)}px`, border: `${u(2)}px solid ${gold}`, borderRadius: u(size * 0.6), background: lapis, fontFamily: 'Quintessential', fontSize: u(size), lineHeight: 1.25, color: '#fff6df' }}>{spaced(node, u(size * 0.27), 'center', 'nowrap')}</div>
        </div>
      </div>
    ),
    /** Le cadre haut de `h`, sur la photo, ou sur les rinceaux et les initiales. `empty` : la vidéo glisse la photo derrière. */
    frame: (h: number, empty = false) => {
      const k = u(h) / FRAME.height;
      const inside = { position: 'absolute' as const, left: hole.x * k, top: hole.y * k };
      return (
        <div style={{ position: 'relative', display: 'flex', flexShrink: 0, width: FRAME.width * k, height: h * u(1) }}>
          {!empty && <img src={portrait} alt="" width={hole.width * k} height={hole.height * k} style={inside} />}
          {!empty && !photo && (
            <div style={{ ...inside, width: hole.width * k, height: hole.height * k * 0.94, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: 'radial-gradient(circle closest-side, #0f225cf5 45%, #0f225c00)', fontFamily: 'Italianno', fontSize: 275 * k, color: gold }}>
              {firstNames[0]![0]}
              {firstNames[1] && <div style={{ fontSize: 170 * k, color: '#f0dcb0', padding: `0 ${26 * k}px` }}>&</div>}
              {firstNames[1]?.[0]}
            </div>
          )}
          <img src={frame} alt="" width={FRAME.width * k} height={FRAME.height * k} style={{ position: 'absolute', left: 0, top: 0 }} />
        </div>
      );
    },
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="0 0 48 48"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} fill="none" stroke={brass} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  };
}

/** Un fichier du modèle, pour ffmpeg. */
export const asset = (name: string) => join(process.cwd(), 'assets', FOLDER, name);
