import 'server-only';

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { picture } from './picture';

/** L'affiche et la vidéo sont dessinées sur 1080 de large, puis agrandies au format demandé. */
export const WIDTH = 1080;

const FONTS = [
  ['Great Vibes', 'great-vibes-latin-400-normal.woff', 400, 'normal'],
  ['Pinyon Script', 'pinyon-script-latin-400-normal.woff', 400, 'normal'],
  ['Marcellus', 'marcellus-latin-400-normal.woff', 400, 'normal'],
  ['Alex Brush', 'alex-brush-latin-400-normal.woff', 400, 'normal'],
  ['Forum', 'forum-latin-400-normal.woff', 400, 'normal'],
  ['Imperial Script', 'imperial-script-latin-400-normal.woff', 400, 'normal'],
  ['Gilda Display', 'gilda-display-latin-400-normal.woff', 400, 'normal'],
  ['Luxurious Script', 'luxurious-script-latin-400-normal.woff', 400, 'normal'],
  ['Bodoni Moda', 'bodoni-moda-latin-400-normal.woff', 400, 'normal'],
  ['Ephesis', 'ephesis-latin-400-normal.woff', 400, 'normal'],
  ['Aref Ruqaa', 'aref-ruqaa-latin-400-normal.woff', 400, 'normal'],
  ['Allura', 'allura-latin-400-normal.woff', 400, 'normal'],
  ['El Messiri', 'el-messiri-latin-400-normal.woff', 400, 'normal'],
  ['Italianno', 'italianno-latin-400-normal.woff', 400, 'normal'],
  ['Quintessential', 'quintessential-latin-400-normal.woff', 400, 'normal'],
  ['Parisienne', 'parisienne-latin-400-normal.woff', 400, 'normal'],
  ['Graduate', 'graduate-latin-400-normal.woff', 400, 'normal'],
  ['Playfair Display', 'playfair-display-latin-900-normal.woff', 900, 'normal'],
  ['Jost', 'jost-latin-400-normal.woff', 400, 'normal'],
  ['Jost', 'jost-latin-500-normal.woff', 500, 'normal'],
  ['Jost', 'jost-latin-600-normal.woff', 600, 'normal'],
  ['Cinzel', 'cinzel-latin-600-normal.woff', 600, 'normal'],
  ['Cormorant', 'cormorant-garamond-latin-500-italic.woff', 500, 'italic'],
] as const;
export const loadFonts = () => Promise.all(FONTS.map(async ([name, file, weight, style]) => ({ name, weight, style, data: await readFile(join(process.cwd(), 'assets/fonts', file)) })));

/** Un ornement rangé dans assets/. Ceux d'« Ivoire et or » sont dorés. Ailleurs, le dessin sert de pochoir à un dégradé dans les couleurs du style. */
export const ornament = (file: string, colors?: [string, string]) => picture(`ornement ${file} ${colors ?? ''}`, () => drawOrnament(file, colors));

async function drawOrnament(file: string, colors?: [string, string]) {
  const path = join(process.cwd(), 'assets', file);
  if (!colors) return `data:image/${file.endsWith('.jpg') ? 'jpeg' : 'png'};base64,${(await readFile(path)).toString('base64')}`;
  const { width, height } = await sharp(path).metadata();
  const [edge, middle] = colors;
  const paint = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><linearGradient id="g"><stop stop-color="${edge}"/><stop offset=".5" stop-color="${middle}"/><stop offset="1" stop-color="${edge}"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const png = await sharp(paint).ensureAlpha().composite([{ input: path, blend: 'dest-in' }]).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** Le papier : clair au centre, plus chaud vers les bords. */
export const paper = (back: string, edge: string, grain: boolean) => picture(`papier ${back} ${edge} ${grain}`, () => drawPaper(back, edge, grain));

async function drawPaper(back: string, edge: string, grain: boolean) {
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

/** « À Keur Massar », mais « Cathédrale Notre-Dame » : devant un bâtiment, « À » tout seul est une faute. */
const VENUE = /^(chez|au |aux |à |la |le |les |l[’']|cath|église|eglise|mosquée|mosquee|salle|h[oô]tel|restaurant|mairie|villa|maison|domicile|centre|complexe|grande|place|terrain|jardin)/i;

export const atPlace = (place: string) => (VENUE.test(place) ? place : `À ${place}`);

/** Recadre la photo du client au format demandé, un peu au-dessus du milieu, là où sont les visages. */
export async function cropPhoto(photo: string, w: number, h: number) {
  const image = sharp(Buffer.from(photo.slice(photo.indexOf(',') + 1), 'base64')).rotate();
  const { data, info } = await image.resize(w, h, { fit: 'outside' }).toBuffer({ resolveWithObject: true });
  return sharp(data).extract({ left: Math.round((info.width - w) / 2), top: Math.round((info.height - h) * 0.25), width: w, height: h });
}
