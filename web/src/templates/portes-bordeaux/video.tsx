import 'server-only';

import { join } from 'node:path';
import type { ReactNode } from 'react';
import sharp from 'sharp';
import type { PublicEvent } from '@/lib/api';
import { dayNumber, monthName, readableTime, weekday } from '@/lib/dates';
import { ffmpeg } from '@/lib/ffmpeg';
import { cropPhoto } from '../shared/draw';
import { appear, FPS, H, type Layer, still, studio, W } from '../shared/film';
import { COLORS, loadKit } from './kit';

const { gold, line, wine, ink, soft } = COLORS;
const LASTS = 17;
/** Le second carton recouvre le premier à cet instant. */
const TURN = 9.5;
const PHOTO = { x: 290, y: 372, width: 500, height: 640, at: 3.7 };
/** Un peu après la fin : rien ne s'efface sur la dernière image, celle qu'on garde. */
const END = LASTS + 1;

/** L'arche dorée à festons, comme les portes d'une mosquée. */
const MIHRAB = 'M120 1790V640q0-70 60-92 10-120 120-140 34-100 130-112 60-62 110-96 50 34 110 96 96 12 130 112 110 20 120 140 60 22 60 92V1790Z';
const MIHRAB_INSIDE = 'M144 1766V646q0-54 58-76 10-120 116-138 32-98 126-110 54-54 96-82 42 28 96 82 94 12 126 110 106 18 116 138 58 22 58 76V1766Z';

const center = (top: number, node: ReactNode, style = {}) => <div style={{ position: 'absolute', top, left: 0, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', ...style }}>{node}</div>;

/**
 * L'annonce animée : les portes s'ouvrent sur les mariés, puis la date et le programme.
 * Les portes, la lumière et les pétales sont filmés d'avance (decor.webm, transparent) : ils ne contiennent rien du client.
 */
export async function filmAnnouncement(event: PublicEvent, output: string, photo?: string) {
  const kit = await loadKit(event, W, { grain: true });
  const { cinzel, script, firstNames, shown, date, place, main } = kit;
  const size = kit.nameSize(158);

  type Item = Omit<Layer, 'file' | 'x' | 'y'> & { node: ReactNode };
  const item = (from: number, to: number, node: ReactNode, write = false): Item => ({ from, to, node, write });
  // Un prénom seul se place au milieu de l'espace prévu pour deux.
  const lines = firstNames[1] ? [1128, 1366] : [1240];
  const first: Item[] = [
    ...(kit.muslim ? [item(3.4, 10.4, center(178, kit.bismillah(330)))] : []),
    item(PHOTO.at, 10.4, center(PHOTO.y - 11, kit.arch(PHOTO.width, PHOTO.height, undefined, Boolean(photo)))),
    item(4.6, 10.4, center(1066, 'Avec la bénédiction de leurs familles', { fontSize: 32, color: soft })),
    ...firstNames.map((name, i) => item(5.1 + i * 1.1, 10.4, center(lines[i]!, name, { ...script, height: 190, justifyContent: 'center', fontSize: size, lineHeight: 1.2 }), true)),
    ...(firstNames[1] ? [item(5.9, 10.4, center(1296, '&', { ...script, fontSize: 92, lineHeight: 1.1, color: gold }))] : []),
    item(7.3, 10.4, center(1592, <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}><div>ont la joie de vous inviter</div><div>à leur mariage</div></div>, { fontSize: 36, lineHeight: 1.4, color: soft })),
  ];

  const [month, year] = monthName(date).split(' ');
  const crowded = shown.length > 2;
  const together = !shown.some((m) => m.place && m.place !== place);
  const program = [
    ...shown.map((m) => ({
      main: `${m.name}${m.time ? ` à ${readableTime(m.time)}` : ''}`,
      detail: [kit.otherDay(m), kit.ownPlace(m)].filter(Boolean).join(' · '),
    })),
    ...(together ? [{ main: place, detail: main.landmark ?? '' }] : []),
  ];
  const second: Item[] = [
    item(10.2, END, center(392, 'Le grand jour', { ...cinzel, fontSize: 32 })),
    item(10.4, END, center(470, weekday(date), { ...script, fontSize: 104, lineHeight: 1.25 }), true),
    item(10.7, END, center(618, `${Number(dayNumber(date))}`, { fontFamily: 'Cinzel', fontWeight: 600, fontSize: 230, lineHeight: 1.05, color: wine })),
    item(11.1, END, center(886, `${month} ${year}`, { ...cinzel, fontSize: 50, letterSpacing: 8, color: wine })),
    item(11.4, END, center(980, kit.divider(420))),
    // Le programme est mis en page en entier à chaque fois, avec une seule ligne visible : chacune tombe à sa place exacte.
    ...program.map((_, i) => item(11.8 + i * 0.5, END, (
      <div style={{ position: 'absolute', top: 1070, left: 160, width: 760, height: 500, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: crowded ? 20 : 30, textAlign: 'center' }}>
        {program.map((p, j) => (
          <div key={j} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 760, opacity: i === j ? 1 : 0 }}>
            <div style={{ fontWeight: 500, fontSize: crowded ? 37 : 43, lineHeight: 1.25, color: j === shown.length ? wine : ink, lineClamp: 2 }}>{p.main}</div>
            {p.detail && <div style={{ fontSize: crowded ? 28 : 32, lineHeight: 1.3, color: soft, lineClamp: crowded ? 1 : 2 }}>{p.detail}</div>}
          </div>
        ))}
      </div>
    ))),
    item(13.8, END, center(1602, 'Vous nous ferez honneur', { ...script, fontSize: 74, lineHeight: 1.3 })),
  ];

  await studio(kit.fonts, async ({ folder, save, cut }) => {
    const card = await save('card.png', <>{kit.paper(W, H)}{kit.frame(W, H, 44, 330)}</>);
    const layers: Layer[] = [];
    const add = async (items: Item[]) => {
      for (const { node, ...times } of items) layers.push({ ...(await cut(`${layers.length}.png`, node)), ...times });
    };
    await add(first);
    layers.push({
      file: await save('date.png', <>{kit.paper(W, H)}<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', top: 0, left: 0 }} fill="none"><path d={MIHRAB} stroke={gold} strokeWidth="5" /><path d={MIHRAB_INSIDE} stroke={line} strokeWidth="2" /></svg></>),
      x: 0, y: 0, from: TURN, to: END,
    });
    await add(second);

    const portrait = join(folder, 'photo.png');
    const mask = join(folder, 'mask.png');
    if (photo) {
      const { width, height } = PHOTO;
      // Deux fois plus grande que son cadre : le lent recul de la photo reste net et ne tremble pas.
      await (await cropPhoto(photo, width * 2, height * 2)).png().toFile(portrait);
      await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%"/><path fill="#fff" d="M0 ${height}V${width / 2}a${width / 2} ${width / 2} 0 0 1 ${width} 0V${height}Z"/></svg>`)).removeAlpha().png().toFile(mask);
    }
    await ffmpeg(montage({ card, layers, photo: photo ? [portrait, mask] : [] }, output));
  });
}

function montage({ card, layers, photo }: { card: string; layers: Layer[]; photo: string[] }, output: string) {
  const assets = join(process.cwd(), 'assets/portes-bordeaux');
  const files = [card, ...layers.map((l) => l.file), ...photo];
  const decor = files.length;
  const { x, y, width, height, at } = PHOTO;
  const shown = TURN + 1.5 - at;
  const steps = [
    `[0]${still(LASTS, 'yuv420p')}[card]`,
    ...(photo.length
      ? [
          `[${decor - 2}]zoompan=z='1.16-0.16*sin(PI/2*min(1,on/${5.5 * FPS}))':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*0.35':d=${Math.round(shown * FPS)}:s=${width}x${height}:fps=${FPS},format=rgba[portrait]`,
          `[${decor - 1}]format=gray,loop=loop=${Math.round(shown * FPS) - 1}:size=1,setpts=N/${FPS}/TB,fps=${FPS}[mask]`,
          `[portrait][mask]alphamerge,fade=in:st=0:d=0.7:alpha=1,setpts=PTS+${at}/TB[photo]`,
          `[card][photo]overlay=x=${x}:y='${y}+18*pow(max(0,1-(t-${at})/0.9),2)':eof_action=pass[v0]`,
        ]
      : ['[card]null[v0]']),
    ...appear(layers, 1),
    `[v${layers.length}][${decor}:v]overlay=eof_action=pass,format=yuv420p[film]`,
  ];
  return [
    ...files.flatMap((file) => ['-i', file]),
    // Seul ce décodeur lit la transparence du VP9.
    '-c:v', 'libvpx-vp9', '-i', join(assets, 'decor.webm'),
    '-i', join(assets, 'musique.m4a'),
    '-filter_complex', steps.join(';'), '-map', '[film]', '-map', `${decor + 1}:a`, '-t', `${LASTS}`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', `${FPS}`, '-c:a', 'copy', '-movflags', '+faststart', '-f', 'mp4', output,
  ];
}
