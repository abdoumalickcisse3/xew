import 'server-only';

import { join } from 'node:path';
import type { ReactNode } from 'react';
import type { PublicEvent } from '@/lib/api';
import { longDate, readableTime, weekday } from '@/lib/dates';
import { ffmpeg } from '@/lib/ffmpeg';
import { cropPhoto, ornament } from '../shared/draw';
import { appear, FPS, H, type Layer, still, studio, W } from '../shared/film';
import { asset, COLORS, FRAME, loadKit, windowOf } from './kit';
import { lettersOf } from '../shared/letters';

const { lapis, gold, soft, red } = COLORS;
const LASTS = 17;
/** La page de la date recouvre celle des mariés à cet instant. */
const TURN = 9.4;
/** Les prénoms de la couverture s'effacent quand elle se soulève. */
const MELT = 1.7;
/** L'arche des mariés, plus large que l'écran : son socle touche les bords. */
const TOP = 120;
const LEFT = (W - FRAME.width) / 2;
const HOLE = { x: FRAME.hole.x + LEFT, y: FRAME.hole.y + TOP, width: FRAME.hole.width, height: FRAME.hole.height };
/** Un peu après la fin : rien ne s'efface sur la dernière image, celle qu'on garde. */
const END = LASTS + 1;

const center = (top: number, node: ReactNode, style = {}) => <div style={{ position: 'absolute', top, left: 0, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', ...style }}>{node}</div>;

/**
 * L'annonce animée : la couverture de cuir tourne, on entre dans la page, les mariés apparaissent, puis la date et le programme.
 * Le livre (avec ou sans chapelet), le jasmin et la poudre d'or sont filmés d'avance (decor.webm et decor-simple.webm, transparents) : ils ne contiennent rien du client.
 */
export async function filmAnnouncement(event: PublicEvent, output: string, photo?: string) {
  const kit = await loadKit(event, W);
  const { caps, script, firstNames, shown, date, place, main } = kit;

  type Item = Omit<Layer, 'file' | 'x' | 'y'> & { node: ReactNode };
  const item = (from: number, to: number, node: ReactNode, write = false): Item => ({ from, to, node, write });
  // Deux prénoms courts tiennent sur une ligne, écrits d'un seul trait ; deux longs passent l'un sous l'autre.
  const { widest, all, stacked } = lettersOf(firstNames, 'Italianno');
  const size = stacked ? Math.min(140, 840 / widest) : Math.min(235, 890 / all);
  const names = (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {firstNames[0]}{firstNames[1] && <div style={{ fontSize: size * 0.6, color: red, padding: `0 ${size * 0.14}px 0 ${size * 0.2}px` }}>&</div>}{firstNames[1]}
    </div>
  );
  const name = { ...script, justifyContent: 'center', fontSize: size, lineHeight: 1.2 };
  const first: Item[] = [
    item(5.6, 10.3, center(1540 - (stacked ? 86 : 0), 'Avec la bénédiction de leurs familles', { fontSize: 34, color: soft })),
    ...(stacked
      ? [
          item(5.9, 10.3, center(1510, firstNames[0], { ...name, height: 150 }), true),
          item(6.5, 10.3, center(1636, '&', { ...script, fontSize: 58, lineHeight: 1, color: red })),
          item(6.8, 10.3, center(1672, firstNames[1], { ...name, height: 150 }), true),
        ]
      : [item(6, 10.3, center(1590, names, { ...name, height: 220 }), true)]),
    item(7.6, 10.3, center(1792 + (stacked ? 14 : 0), 'vous invitent à célébrer leur mariage', { fontSize: 38, color: soft })),
  ];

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
    item(10.2, END, center(400, 'Le grand jour', { ...caps, fontSize: 34 })),
    item(10.5, END, center(450, weekday(date), { ...script, fontSize: 160, lineHeight: 1.25 }), true),
    // Le programme est mis en page en entier à chaque fois, avec une seule ligne visible : chacune tombe à sa place exacte.
    ...program.map((_, i) => item(11.8 + i * 0.5, END, (
      <div style={{ position: 'absolute', top: 890, left: 140, width: 800, height: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: crowded ? 14 : 28, textAlign: 'center' }}>
        {program.map((p, j) => (
          <div key={j} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 800, opacity: i === j ? 1 : 0 }}>
            <div style={{ fontWeight: 500, fontSize: crowded ? 39 : 44, lineHeight: 1.22, color: j === shown.length ? red : lapis, lineClamp: 2 }}>{p.main}</div>
            {p.detail && <div style={{ fontSize: crowded ? 30 : 34, lineHeight: 1.25, color: soft, lineClamp: crowded ? 1 : 2 }}>{p.detail}</div>}
          </div>
        ))}
      </div>
    ))),
    item(13.8, END, center(1290, 'Vous nous ferez honneur', { ...script, fontSize: 104, lineHeight: 1.3 })),
  ];

  const [band, well, pen] = await Promise.all([ornament('manuscrit-enlumine/bandeau.png'), ornament('manuscrit-enlumine/encrier.png'), ornament('manuscrit-enlumine/calame.png')]);
  await studio(kit.fonts, async ({ folder, save, cut }) => {
    const frame = (empty: boolean) => <div style={{ position: 'absolute', left: LEFT, top: TOP, display: 'flex' }}>{kit.frame(FRAME.height, empty)}</div>;
    const bismillah = kit.muslim && center(50, kit.bismillah(270));
    const card = await save('card.png', <>{kit.page(W, H)}{frame(Boolean(photo))}{bismillah}</>);
    const front = photo && join(folder, 'front.png');
    if (front) await (await windowOf(card, HOLE)).toFile(front);
    // Dans le cartouche de la couverture, les prénoms : la seule chose du client avant l'ouverture.
    const cover = stacked ? Math.min(124, 500 / widest) : Math.min(150, 500 / all);
    const label = await cut('label.png', center(975, (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ ...caps, fontSize: 28, color: '#f0dcb0' }}>Mariage de</div>
        <div style={{ ...script, color: gold, display: 'flex', flexDirection: stacked ? 'column' : 'row', alignItems: 'center', fontSize: cover, lineHeight: stacked ? 0.86 : 1.1 }}>
          {firstNames[0]}{firstNames[1] && <div style={{ fontSize: cover * 0.62, lineHeight: stacked ? 0.72 : 1.1, color: '#f0dcb0', padding: `0 ${cover * 0.16}px` }}>&</div>}{firstNames[1]}
        </div>
      </div>
    ), { height: 300, justifyContent: 'center' }));
    const chapter = (
      <>
        {kit.page(W, H)}
        <img src={well} alt="" width={360} height={337} style={{ position: 'absolute', left: 360, top: 1480 }} />
        <img src={pen} alt="" width={24} height={400} style={{ position: 'absolute', left: 528, top: 1208, transform: 'rotate(62deg)', transformOrigin: '50% 100%' }} />
        <img src={band} alt="" width={860} height={206} style={{ position: 'absolute', left: 110, top: 130 }} />
        {center(690, kit.plate(longDate(date).replace(/^\S+\s/, ''), 84))}
      </>
    );
    const layers: Layer[] = [];
    const add = async (items: Item[]) => {
      for (const { node, ...times } of items) layers.push({ ...(await cut(`${layers.length}.png`, node)), ...times });
    };
    await add(first);
    layers.push({ file: await save('date.png', chapter), x: 0, y: 0, from: TURN, to: END });
    await add(second);

    const portrait = join(folder, 'photo.jpg');
    // Un peu plus grande que son cadre : le lent recul de la photo reste net et ne tremble pas.
    if (photo) await (await cropPhoto(photo, Math.round(HOLE.width * 1.6), Math.round(HOLE.height * 1.6))).jpeg({ quality: 94 }).toFile(portrait);
    await ffmpeg(montage({ decor: kit.muslim ? 'decor.webm' : 'decor-simple.webm', card, label, layers, photo: front ? [portrait, front] : [] }, output));
  });
}

function montage({ decor: scene, card, label, layers, photo }: { decor: string; card: string; label: { file: string; x: number; y: number }; layers: Layer[]; photo: string[] }, output: string) {
  const files = [card, ...layers.map((l) => l.file), label.file, ...photo];
  const decor = files.length;
  const melted = layers.length + 1;
  const { x, y, width, height } = HOLE;
  // La photo est posée avant que le livre ne s'efface, puis retirée quand la page de la date la recouvre.
  const from = 3;
  const frames = Math.round((TURN + 1 - from) * FPS);
  const steps = [
    `[0]${still(LASTS, 'yuv420p')}[card]`,
    ...(photo.length
      ? [
          `[${melted + 1}]zoompan=z='1.14-0.14*sin(PI/2*min(1,on/${6 * FPS}))':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*0.35':d=${frames}:s=${width}x${height}:fps=${FPS},setpts=PTS+${from}/TB[portrait]`,
          `[${melted + 2}]${still(TURN + 1)}[front]`,
          `[card][portrait]overlay=x=${x}:y=${y}:eof_action=pass[behind]`,
          `[behind][front]overlay=x=${x}:y=${y}:eof_action=pass[v0]`,
        ]
      : ['[card]null[v0]']),
    ...appear(layers, 1),
    `[v${layers.length}][${decor}:v]overlay=eof_action=pass[lit]`,
    `[${melted}]${still(MELT)},fade=out:st=${MELT - 0.5}:d=0.5:alpha=1[label]`,
    `[lit][label]overlay=x=${label.x}:y=${label.y}:eof_action=pass,format=yuv420p[film]`,
  ];
  return [
    ...files.flatMap((file) => ['-i', file]),
    // Seul ce décodeur lit la transparence du VP9.
    '-c:v', 'libvpx-vp9', '-i', asset(scene),
    '-i', asset('musique.m4a'),
    '-filter_complex', steps.join(';'), '-map', '[film]', '-map', `${decor + 1}:a`, '-t', `${LASTS}`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', `${FPS}`, '-c:a', 'copy', '-movflags', '+faststart', '-f', 'mp4', output,
  ];
}
