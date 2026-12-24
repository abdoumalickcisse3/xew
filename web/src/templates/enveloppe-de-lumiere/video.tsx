import 'server-only';

import { join } from 'node:path';
import type { ReactNode } from 'react';
import type { PublicEvent } from '@/lib/api';
import { dayNumber, monthName, readableTime, weekday } from '@/lib/dates';
import { ffmpeg } from '@/lib/ffmpeg';
import { cropPhoto, ornament } from '../shared/draw';
import { appear, FPS, H, type Layer, still, studio, W } from '../shared/film';
import { ARCH, COLORS, loadKit } from './kit';

const { shine, brown, ink, soft } = COLORS;
const LASTS = 17;
/** La page de la date recouvre celle des mariés à cet instant. */
const TURN = 9.4;
/** Le sceau filmé disparaît dans la lumière : ses initiales aussi. */
const MELT = 2.3;
/** Le haut de l'arche, et l'ouverture où glisse la photo. L'arche est dessinée plus large que l'écran, ses fleurs dépassent. */
const TOP = 96;
const HOLE = { x: ARCH.hole.x - (ARCH.width - W) / 2, y: ARCH.hole.y + TOP, width: ARCH.hole.width, height: ARCH.hole.height };
/** Un peu après la fin : rien ne s'efface sur la dernière image, celle qu'on garde. */
const END = LASTS + 1;
const ASSETS = join(process.cwd(), 'assets/enveloppe-de-lumiere');

const center = (top: number, node: ReactNode, style = {}) => <div style={{ position: 'absolute', top, left: 0, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', ...style }}>{node}</div>;

/**
 * L'annonce animée : l'enveloppe s'ouvre, la lumière sort, les mariés apparaissent sous l'arche, puis la date et le programme.
 * L'enveloppe, la lumière et la poussière d'or sont filmées d'avance (decor.webm, transparent) : elles ne contiennent rien du client.
 */
export async function filmAnnouncement(event: PublicEvent, output: string, photo?: string) {
  const kit = await loadKit(event, W);
  const { caps, script, firstNames, shown, date, place, main } = kit;

  type Item = Omit<Layer, 'file' | 'x' | 'y'> & { node: ReactNode };
  const item = (from: number, to: number, node: ReactNode, write = false): Item => ({ from, to, node, write });
  // Deux prénoms courts tiennent sur une ligne, écrits d'un seul trait ; deux longs passent l'un sous l'autre.
  const line = kit.lineSize(158, 870);
  const stacked = Boolean(firstNames[1]) && line < 104;
  const size = stacked ? kit.nameSize(136, 900) : line;
  const names = (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {firstNames[0]}{firstNames[1] && <div style={{ fontSize: size * 0.6, color: shine, padding: `0 ${size * 0.18}px 0 ${size * 0.3}px` }}>&</div>}{firstNames[1]}
    </div>
  );
  const name = { ...script, justifyContent: 'center', fontSize: size, lineHeight: 1.2 };
  const first: Item[] = [
    item(5, 10.3, center(1396, 'Avec la bénédiction de leurs familles', { fontSize: 34, color: soft })),
    ...(stacked
      ? [
          item(5.4, 10.3, center(1444, firstNames[0], { ...name, height: 140 }), true),
          item(6.1, 10.3, center(1564, '&', { ...script, fontSize: 70, lineHeight: 1, color: shine })),
          item(6.4, 10.3, center(1614, firstNames[1], { ...name, height: 140 }), true),
        ]
      : [item(5.5, 10.3, center(1476, names, { ...name, height: 220 }), true)]),
    item(7.4, 10.3, center(1766, 'vous invitent à célébrer leur mariage', { fontSize: 38, color: soft })),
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
    item(10.2, END, center(420, 'Le grand jour', { ...caps, fontSize: 32 })),
    item(10.4, END, center(470, weekday(date), { ...script, fontSize: 112, lineHeight: 1.25 }), true),
    item(10.8, END, center(612, `${Number(dayNumber(date))}`, { fontFamily: 'Marcellus', fontSize: 230, lineHeight: 1.05, color: brown })),
    item(11.2, END, center(864, `${month} ${year}`, { ...caps, fontSize: 48, letterSpacing: 8, color: brown })),
    // Le programme est mis en page en entier à chaque fois, avec une seule ligne visible : chacune tombe à sa place exacte.
    ...program.map((_, i) => item(11.8 + i * 0.5, END, (
      <div style={{ position: 'absolute', top: 956, left: 175, width: 730, height: 460, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: crowded ? 14 : 28, textAlign: 'center' }}>
        {program.map((p, j) => (
          <div key={j} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 730, opacity: i === j ? 1 : 0 }}>
            <div style={{ fontWeight: 500, fontSize: crowded ? 39 : 44, lineHeight: 1.22, color: j === shown.length ? brown : ink, lineClamp: 2 }}>{p.main}</div>
            {p.detail && <div style={{ fontSize: crowded ? 30 : 34, lineHeight: 1.25, color: soft, lineClamp: crowded ? 1 : 2 }}>{p.detail}</div>}
          </div>
        ))}
      </div>
    ))),
    item(13.8, END, center(1716, 'Vous nous ferez honneur', { ...script, fontSize: 90, lineHeight: 1.3 })),
  ];

  const page = await ornament('enveloppe-de-lumiere/date.jpg');
  await studio(kit.fonts, async ({ folder, save, cut }) => {
    const arch = (front: boolean) => <div style={{ position: 'absolute', left: (W - ARCH.width) / 2, top: TOP, display: 'flex' }}>{kit.arch(ARCH.height, undefined, front)}</div>;
    const bismillah = kit.muslim && center(34, kit.bismillah(250));
    const card = await save('card.png', <>{kit.paper(W, H)}{arch(Boolean(photo))}{bismillah}</>);
    const front = photo && await save('front.png', arch(true));
    const seal = await cut('seal.png', center(767, kit.seal(336, false)));
    const layers: Layer[] = [];
    const add = async (items: Item[]) => {
      for (const { node, ...times } of items) layers.push({ ...(await cut(`${layers.length}.png`, node)), ...times });
    };
    await add(first);
    layers.push({ file: await save('date.png', <img src={page} alt="" width={W} height={H} />), x: 0, y: 0, from: TURN, to: END });
    await add(second);

    const portrait = join(folder, 'photo.jpg');
    // Un peu plus grande que son cadre : le lent recul de la photo reste net et ne tremble pas.
    if (photo) await (await cropPhoto(photo, Math.round(HOLE.width * 1.6), Math.round(HOLE.height * 1.6))).jpeg({ quality: 94 }).toFile(portrait);
    await ffmpeg(montage({ card, seal, layers, photo: front ? [portrait, front] : [] }, output));
  });
}

function montage({ card, seal, layers, photo }: { card: string; seal: { file: string; x: number; y: number }; layers: Layer[]; photo: string[] }, output: string) {
  const files = [card, ...layers.map((l) => l.file), seal.file, ...photo];
  const decor = files.length;
  const melted = layers.length + 1;
  const { x, y, width, height } = HOLE;
  // La photo est posée avant que l'enveloppe ne s'ouvre, puis retirée quand la page de la date la recouvre.
  const from = 3;
  const frames = Math.round((TURN + 1 - from) * FPS);
  const steps = [
    `[0]${still(LASTS, 'yuv420p')}[card]`,
    ...(photo.length
      ? [
          `[${melted + 1}]zoompan=z='1.14-0.14*sin(PI/2*min(1,on/${6 * FPS}))':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*0.35':d=${frames}:s=${width}x${height}:fps=${FPS},setpts=PTS+${from}/TB[portrait]`,
          `[${melted + 2}]${still(TURN + 1)}[front]`,
          `[card][portrait]overlay=x=${x}:y=${y}:eof_action=pass[behind]`,
          '[behind][front]overlay=eof_action=pass[v0]',
        ]
      : ['[card]null[v0]']),
    ...appear(layers, 1),
    `[v${layers.length}][${decor}:v]overlay=eof_action=pass[lit]`,
    `[${melted}]${still(MELT)},fade=out:st=${MELT - 0.5}:d=0.5:alpha=1[seal]`,
    `[lit][seal]overlay=x=${seal.x}:y=${seal.y}:eof_action=pass,format=yuv420p[film]`,
  ];
  return [
    ...files.flatMap((file) => ['-i', file]),
    // Seul ce décodeur lit la transparence du VP9.
    '-c:v', 'libvpx-vp9', '-i', join(ASSETS, 'decor.webm'),
    '-i', join(ASSETS, 'musique.m4a'),
    '-filter_complex', steps.join(';'), '-map', '[film]', '-map', `${decor + 1}:a`, '-t', `${LASTS}`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', `${FPS}`, '-c:a', 'copy', '-movflags', '+faststart', '-f', 'mp4', output,
  ];
}
