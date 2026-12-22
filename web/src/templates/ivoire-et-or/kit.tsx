import 'server-only';

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { CSSProperties } from 'react';
import sharp from 'sharp';
import type { PublicEvent } from '@/lib/api';
import { dayNumber, monthName, readableTime, weekday } from '@/lib/dates';
import styles from '@/lib/styles.json';

/** L'affiche et la vidéo sont dessinées sur 1080 de large, puis agrandies au format demandé. */
const WIDTH = 1080;
/** L'encre des prénoms : la même que sur le site (themes.css). */
const NAMES = { BISMILLAH_OR: '#1f1b16', TERANGA_VERT: '#1f4a3c', NUIT_DOREE: '#f1e6cb', ALLIANCE_ROSE: '#5a222c', CORNICHE_BLEUE: '#173a5e', STUDIO_BLANC: '#1a1a1a' };

const font = (file: string) => readFile(join(process.cwd(), 'assets/fonts', file));

/** Les ornements d'origine sont dorés. Ailleurs, le dessin sert de pochoir à un dégradé dans les couleurs du style. */
export async function ornament(file: string, colors?: [string, string]) {
  const path = join(process.cwd(), 'assets/ivoire-et-or', file);
  if (!colors) return `data:image/png;base64,${(await readFile(path)).toString('base64')}`;
  const { width, height } = await sharp(path).metadata();
  const [edge, middle] = colors;
  const paint = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><linearGradient id="g"><stop stop-color="${edge}"/><stop offset=".5" stop-color="${middle}"/><stop offset="1" stop-color="${edge}"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const png = await sharp(paint).ensureAlpha().composite([{ input: path, blend: 'dest-in' }]).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** Le papier : clair au centre, plus chaud vers les bords. */
async function paper(back: string, edge: string, grain: boolean) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960"><radialGradient id="g" cx=".5" cy=".42" r=".72"><stop offset=".2" stop-color="${back}"/><stop offset="1" stop-color="${edge}"/></radialGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  if (!grain) return `data:image/png;base64,${(await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64')}`;
  // Un grain très fin : sans lui, le dégradé se découpe en bandes dans la vidéo. Il alourdirait l'affiche pour rien.
  const { data, info } = await sharp(Buffer.from(svg)).resize(WIDTH, 1920).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let seed = 7;
  for (let i = 0; i < data.length; i += 3) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const speck = ((seed >> 16) % 5) - 2;
    for (let k = i; k < i + 3; k++) data[k] = Math.min(255, Math.max(0, data[k]! + speck));
  }
  const png = await sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

const FONTS = [
  ['Great Vibes', 'great-vibes-latin-400-normal.woff', 400, 'normal'],
  ['Jost', 'jost-latin-400-normal.woff', 400, 'normal'],
  ['Jost', 'jost-latin-500-normal.woff', 500, 'normal'],
  ['Jost', 'jost-latin-600-normal.woff', 600, 'normal'],
  ['Cinzel', 'cinzel-latin-600-normal.woff', 600, 'normal'],
  ['Cormorant', 'cormorant-garamond-latin-500-italic.woff', 500, 'italic'],
] as const;
/** « À Keur Massar », mais « Cathédrale Notre-Dame » : devant un bâtiment, « À » tout seul est une faute. */
const VENUE = /^(chez|au |aux |à |la |le |les |l[’']|cath|église|eglise|mosquée|mosquee|salle|h[oô]tel|restaurant|mairie|villa|maison|domicile|centre|complexe|grande|place|terrain|jardin)/i;

/** Tout ce que l'affiche et la vidéo partagent : couleurs, polices, ornements, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number, { grain = false } = {}) {
  const style = event.style ?? 'BISMILLAH_OR';
  const c = styles[style];
  const ink = NAMES[style];
  const tint: [string, string] | undefined = style === 'BISMILLAH_OR' || style === 'NUIT_DOREE' ? undefined : [c.ink, c.frame];
  const [[back, top, bottom, bismillah, rings, divider, godWilling], files] = await Promise.all([
    Promise.all([
      paper(c.back, c.tile, grain), ornament('frame.png', tint), ornament('frame_b.png', tint), ornament('bism.png', tint),
      ornament('rings.png'), ornament('divider.png', tint), ornament('volonte.png', [ink, ink]),
    ]),
    Promise.all(FONTS.map(([, file]) => font(file))),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const muslim = event.religion === 'MUSLIM';
  const main = event.moments.find((m) => m.main);
  const first = event.names.map((n) => n.split(' ')[0] ?? '');

  const gold = `linear-gradient(100deg, ${c.ink}, ${c.frame} 48%, ${c.ink})`;
  const golden: CSSProperties = { backgroundImage: gold, backgroundClip: 'text', color: 'transparent' };
  const cinzel: CSSProperties = { fontFamily: 'Cinzel', fontWeight: 600, letterSpacing: u(3.6), color: c.accent, textTransform: 'uppercase' };
  const side = { position: 'absolute' as const, top: u(150), bottom: u(150), width: u(2), backgroundImage: `linear-gradient(${c.frame}00, ${c.frame} 15%, ${c.frame} 85%, ${c.frame}00)` };
  const drawn = (src: string, w: number, h: number) => <img src={src} alt="" width={u(w)} height={u(h)} />;

  return {
    c, ink, u, muslim, main, first, gold, cinzel, drawn,
    fonts: FONTS.map(([name, , weight, style], i) => ({ name, data: files[i]!, weight, style })),
    fullNames: event.names.some((n) => n.includes(' ')) ? event.names.join(' & ') : undefined,
    paper: (height: number) => <img src={back} alt="" width={width} height={height} style={{ position: 'absolute', top: 0, left: 0 }} />,
    frame: (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex' }}>
        <div style={{ position: 'absolute', top: u(24), left: u(30), display: 'flex' }}>{drawn(top, 1020, 157)}</div>
        <div style={{ position: 'absolute', bottom: u(24), left: u(30), display: 'flex' }}>{drawn(bottom, 1020, 157)}</div>
        <div style={{ ...side, left: u(52) }} />
        <div style={{ ...side, right: u(52) }} />
      </div>
    ),
    bismillah: (w: number) => drawn(bismillah, w, w * 0.323),
    divider: (w: number) => drawn(divider, w, w * 0.177),
    rings: (w: number) => <img src={rings} alt="" width={u(w)} height={u(w * 0.8)} style={style === 'STUDIO_BLANC' ? { filter: 'grayscale(1)' } : {}} />,
    godWilling: drawn(godWilling, 198, 60),
    /** Deux longs prénoms rétrécissent au lieu de sortir du cadre. */
    names: (largest: number) => {
      const size = Math.min(largest, 1720 / Math.max(first.join('').length + 3, 1));
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: u(20), fontFamily: 'Great Vibes', fontSize: u(size), lineHeight: 1.25, color: ink }}>
          <div>{first[0]}</div>
          {first[1] && <div style={{ ...golden, padding: `0 ${u(size * 0.04)}px 0 ${u(size * 0.16)}px` }}>&</div>}
          {first[1] && <div>{first[1]}</div>}
        </div>
      );
    },
    /** Le jour de la semaine, la date dans son arche, puis l'heure. */
    day: (padding = 24) => {
      if (!main?.date) return null;
      const [month = '', year] = monthName(main.date).split(' ');
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(28) }}>
          <div style={{ ...cinzel, display: 'flex', width: u(270), justifyContent: 'flex-end', fontSize: u(30) }}>{weekday(main.date)}</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(166), padding: `${u(padding)}px 0 ${u(12)}px`, border: `${u(2)}px solid ${c.frame}`, borderRadius: `${u(83)}px ${u(83)}px ${u(8)}px ${u(8)}px`, fontWeight: 500, fontSize: u(22), letterSpacing: u(3), lineHeight: 1.1, color: ink }}>
            <div style={{ textTransform: 'uppercase', fontSize: u(month.length > 8 ? 18 : 22) }}>{month}</div>
            <div style={{ fontWeight: 600, fontSize: u(74), letterSpacing: 0 }}>{dayNumber(main.date)}</div>
            <div>{year}</div>
          </div>
          <div style={{ ...cinzel, display: 'flex', width: u(270), fontSize: u(30) }}>{main.time ? `À ${readableTime(main.time)}` : muslim ? 'Inch’Allah' : ''}</div>
        </div>
      );
    },
    /** Un lieu long passe à la ligne ; un très long rétrécit. */
    place: main?.place && (
      <div style={{ ...cinzel, fontSize: u(main.place.length > 34 ? 27 : 36), lineHeight: 1.2 }}>{VENUE.test(main.place) ? main.place : `À ${main.place}`}</div>
    ),
    landmark: main?.landmark && <div style={{ fontWeight: 500, fontSize: u(24), color: c.faint }}>{main.landmark}</div>,
  };
}
