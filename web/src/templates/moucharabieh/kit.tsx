import 'server-only';

import { join } from 'node:path';
import sharp from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { cropPhoto, loadFonts, ornament, WIDTH } from '../shared/draw';
import { posterFacts } from '../shared/facts';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { picture } from '../shared/picture';

export const COLORS = { green: '#0b4a38', cream: '#fffaf0', ink: '#3b2415', soft: '#6f5844', cedar: '#7a4322', brass: '#8a5a17', line: '#c4934a' };
const { green, soft, cedar, brass, line } = COLORS;
const FOLDER = 'moucharabieh';

/** L'arche telle que dessinée, et le rectangle qui contient son ouverture. */
export const FRAME = { width: 1200, height: 1400, hole: { x: 239, y: 186, width: 722, height: 1025 } };

/** L'ouverture du cadre, en blanc sur noir. */
export const holeMask = () => {
  const { hole } = FRAME;
  return sharp(join(process.cwd(), 'assets', FOLDER, 'masque.png')).extract({ left: hole.x, top: hole.y, width: hole.width, height: hole.height }).toColourspace('b-w');
};

/** La photo découpée à la forme de l'ouverture ; sans photo, la cour et sa fontaine, avec le minaret derrière ses murs pour un mariage musulman. */
async function cutPhoto(muslim: boolean, photo?: string) {
  const { width, height } = FRAME.hole;
  const picture = await (photo ? await cropPhoto(photo, width, height) : sharp(asset(muslim ? 'cour.jpg' : 'cour-simple.jpg')).resize(width, height, { position: 'bottom' })).removeAlpha().toBuffer();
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

/** On écarte les mots nous-mêmes : dans une image, l'espace d'El Messiri est trop étroite. */
export const spaced = (text: string, gap: number, justifyContent = 'center', flexWrap: 'wrap' | 'nowrap' = 'wrap') => (
  <div style={{ display: 'flex', flexWrap, justifyContent, columnGap: gap }}>{text.split(' ').map((word, i) => <div key={i}>{word}</div>)}</div>
);

/** Ce que l'affiche et la vidéo partagent : le mur de plâtre au soleil, l'arche, la plaque émaillée, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number, photo?: string) {
  const facts = posterFacts(event);
  const { firstNames, religion } = facts;
  const muslim = religion === 'MUSLIM';
  const [wall, tiles, frame, bismillah, fonts, portrait] = await Promise.all([
    ornament(`${FOLDER}/mur.jpg`), ornament(`${FOLDER}/zellige.jpg`), ornament(`${FOLDER}/cadre.png`), ornament('ivoire-et-or/bism.png', [green, green]), loadFonts(), photo ? cutPhoto(muslim, photo) : picture(`cadre ${FOLDER} ${muslim}`, () => cutPhoto(muslim)),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const { hole } = FRAME;

  return {
    ...facts, u, fonts,
    muslim,
    caps: { fontFamily: 'Jost', fontWeight: 500, letterSpacing: u(4), color: soft, textTransform: 'uppercase' as const },
    script: { fontFamily: 'Allura', color: green },
    /** Le plâtre au soleil, dans un cadre de zellige et son filet de laiton. */
    wall: (w: number, h: number) => (
      <div style={{ position: 'absolute', top: 0, left: 0, width: w, height: h, display: 'flex', backgroundColor: green, backgroundImage: `url(${tiles})`, backgroundSize: `${u(108)}px ${u(108)}px` }}>
        <img src={wall} alt="" width={w - u(72)} height={h - u(72)} style={{ position: 'absolute', top: u(36), left: u(36), objectFit: 'cover', border: `${u(5)}px solid ${line}` }} />
      </div>
    ),
    bismillah: (w: number) => <img src={bismillah} alt="" width={u(w)} height={u(w * 0.323)} />,
    /** Une plaque émaillée verte, cerclée de laiton. */
    plate: (node: string, size: number) => (
      <div style={{ display: 'flex', padding: u(5), borderRadius: u(16), background: line, boxShadow: `0 ${u(10)}px ${u(22)}px #5a3a1a80` }}>
        <div style={{ display: 'flex', padding: u(6), borderRadius: u(12), background: '#07372a' }}>
          <div style={{ display: 'flex', padding: `${u(size * 0.34)}px ${u(size * 0.8)}px ${u(size * 0.24)}px`, border: `${u(2)}px solid #e0b466`, borderRadius: u(8), background: green, fontFamily: 'El Messiri', fontSize: u(size), lineHeight: 1.25, color: '#fff6df' }}>{spaced(node, u(size * 0.27), 'center', 'nowrap')}</div>
        </div>
      </div>
    ),
    /** Le cadre haut de `h`, sur la photo, ou sur la cour et les initiales. `empty` : la vidéo glisse la photo derrière. */
    frame: (h: number, empty = false) => {
      const k = u(h) / FRAME.height;
      const inside = { position: 'absolute' as const, left: hole.x * k, top: hole.y * k };
      return (
        <div style={{ position: 'relative', display: 'flex', flexShrink: 0, width: FRAME.width * k, height: h * u(1) }}>
          {!empty && <img src={portrait} alt="" width={hole.width * k} height={hole.height * k} style={inside} />}
          {!empty && !photo && (
            <div style={{ ...inside, width: hole.width * k, height: hole.height * k * 0.52, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Allura', fontSize: 185 * k, color: green }}>
              {firstNames[0]![0]}
              {firstNames[1] && <div style={{ fontSize: 112 * k, color: cedar, padding: `0 ${26 * k}px` }}>&</div>}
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
