import 'server-only';

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import sharp from 'sharp';
import type { PublicEvent } from '@/lib/api';
import { ffmpeg } from '@/lib/ffmpeg';
import { loadKit, ornament } from './kit';
import { VERSES } from './verses';

const W = 1080;
const H = 1920;
const FPS = 30;

/** Un élément de la vidéo, et le moment où il arrive dans sa scène. `write` le découvre de gauche à droite, comme une plume. */
type Item = { at: number; top?: number; node: ReactNode; write?: boolean };
type Scene = { start: number; end: number; items: Item[] };
type Layer = { file: string; x: number; y: number; from: number; to: number; write?: boolean };

/** L'annonce animée de Mamadou et Fatou, remplie par la fiche : le verset, l'invitation, puis les prénoms seuls. */
export async function filmAnnouncement(event: PublicEvent, output: string) {
  const kit = await loadKit(event, W, { grain: true });
  const { c, ink, muslim } = kit;
  const verse = event.religion && event.religion !== 'OTHER' ? VERSES[event.religion] : undefined;
  const text = { fontSize: 31, color: c.text };

  const scenes: Scene[] = [];
  let clock = 0;
  const scene = (lasts: number, items: (Item | '' | false | undefined)[]) => {
    scenes.push({ start: clock, end: clock + lasts, items: items.filter((i): i is Item => Boolean(i)) });
    clock += lasts;
  };
  if (verse) {
    scene(7.4, [
      muslim && { at: 0.2, node: kit.bismillah(600) },
      { at: 0.9, top: 60, node: kit.divider(560) },
      muslim && { at: 1.6, top: 60, node: <img src={await ornament('verse.png', [ink, ink])} alt="" width={820} height={162} /> },
      { at: 2.4, top: 44, write: true, node: <div style={{ width: 800, fontSize: 33, lineHeight: 1.5, color: c.text }}>{`«\u00a0${verse.text}\u00a0»`}</div> },
      { at: 3.6, top: 30, node: <div style={{ ...kit.cinzel, fontSize: 26 }}>{verse.source}</div> },
      { at: 3.9, top: 50, node: <img src={await ornament('hands.png', [c.ink, c.frame])} alt="" width={420} height={400} /> },
    ]);
  }
  scene(16, [
    muslim && { at: 0.1, node: kit.bismillah(560) },
    { at: 0.5, top: 6, node: <div style={{ ...text, fontSize: 28 }}>Avec la bénédiction de leurs familles</div> },
    { at: 1.1, top: 44, write: true, node: kit.names(128) },
    kit.fullNames && { at: 2.4, node: <div style={{ fontFamily: 'Cormorant', fontStyle: 'italic', fontWeight: 500, fontSize: 36, color: ink }}>{kit.fullNames}</div> },
    { at: 3, top: 26, node: <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>{kit.divider(300)}{kit.rings(150)}{kit.divider(300)}</div> },
    { at: 3.9, top: 34, node: <div style={text}>ont l’honneur de vous inviter à leur mariage</div> },
    muslim && { at: 4.6, top: 4, node: kit.godWilling },
    { at: 5.4, top: 30, node: kit.day() },
    kit.place && { at: 6.6, top: 60, node: <div style={{ display: 'flex', maxWidth: 820 }}>{kit.place}</div> },
    kit.landmark && { at: 7.2, top: 10, node: <div style={{ display: 'flex', maxWidth: 820 }}>{kit.landmark}</div> },
  ]);
  const closing = clock;
  scene(3.8, [
    { at: 0.2, node: kit.rings(240) },
    { at: 0.5, top: 30, write: true, node: kit.names(140) },
    muslim && { at: 1.3, top: 10, node: kit.godWilling },
  ]);

  const folder = await mkdtemp(join(tmpdir(), 'xew-video-'));
  try {
    const save = async (name: string, node: ReactNode) => {
      const image = new ImageResponse(<div style={{ width: W, height: H, display: 'flex', position: 'relative', fontFamily: 'Jost', fontWeight: 400 }}>{node}</div>, { width: W, height: H, fonts: kit.fonts });
      const file = join(folder, name);
      const bytes = Buffer.from(await image.arrayBuffer());
      await writeFile(file, bytes);
      return { file, bytes };
    };
    const paper = (await save('paper.png', kit.paper(H))).file;
    const frame = (await save('frame.png', kit.frame)).file;

    const layers: Layer[] = [];
    for (const [s, { start, end, items }] of scenes.entries()) {
      for (const [i, item] of items.entries()) {
        // La scène entière est mise en page à chaque fois, avec un seul élément visible : chacun tombe à sa place exacte.
        const { bytes } = await save('scene.png', (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: W, height: H, padding: '150px 80px', textAlign: 'center' }}>
            {items.map(({ node, top = 0 }, j) => <div key={j} style={{ display: 'flex', marginTop: top, opacity: i === j ? 1 : 0 }}>{node}</div>)}
          </div>
        ));
        // Une image réduite à son dessin coûte bien moins cher à animer qu'un écran entier.
        const { data, info } = await sharp(bytes).trim({ background: '#00000000', threshold: 1 }).png().toBuffer({ resolveWithObject: true });
        const file = join(folder, `${s}-${i}.png`);
        await writeFile(file, data);
        layers.push({ file, x: -(info.trimOffsetLeft ?? 0), y: -(info.trimOffsetTop ?? 0), from: start + item.at, to: end, write: item.write });
      }
    }

    const dust = join(folder, 'dust.png');
    await sharp(Buffer.from(dustSvg(c.frame))).png().toFile(dust);
    const shine = join(folder, 'shine.png');
    await sharp(Buffer.from(SHINE)).png().toFile(shine);
    await ffmpeg(film({ paper, frame, dust, shine, layers, closing, shineAt: scenes.at(-2)!.start + 9.5, lasts: clock }, output));
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

/** De la poussière d'or, toujours placée pareil : deux fabrications de la même vidéo donnent la même image. */
function dustSvg(color: string) {
  const dots = Array.from({ length: 34 }, (_, i) => {
    const near = i % 5 === 0;
    return `<circle cx="${(i * 397) % W}" cy="${(i * 751) % (H + 400)}" r="${near ? 5 : 2.4}" opacity="${near ? 0.28 : 0.5}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + 400}" fill="${color}">${dots.join('')}</svg>`;
}
const SHINE = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="${H}"><linearGradient id="g"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><rect width="480" height="${H}" fill="url(#g)" transform="translate(410) skewX(-12)"/></svg>`;

type Film = { paper: string; frame: string; dust: string; shine: string; layers: Layer[]; closing: number; shineAt: number; lasts: number };

/** La recette du montage. Chaque élément monte de quelques points en apparaissant, puis s'efface avec sa scène. */
function film({ paper, frame, dust, shine, layers, closing, shineAt, lasts }: Film, output: string) {
  // Chaque image est lue une fois puis répétée en mémoire : la relire à chaque trame doublait le temps.
  const inputs = [paper, dust, frame, shine, ...layers.map((l) => l.file)].flatMap((file) => ['-i', file]);
  const still = (seconds: number, format = 'rgba') => `format=${format},loop=loop=${Math.round(seconds * FPS) - 1}:size=1,setpts=N/${FPS}/TB,fps=${FPS}`;
  const steps = [
    `[0]${still(lasts, 'yuv420p')}[paper]`,
    `[1]${still(lasts, 'yuva420p')}[dust]`,
    `[paper][dust]overlay=x=0:y=-t*14[a]`,
    `[2]${still(closing + 0.8)},fade=in:st=0:d=0.6:alpha=1,fade=out:st=${closing.toFixed(2)}:d=0.8:alpha=1[frame]`,
    `[a][frame]overlay=eof_action=pass[v0]`,
  ];
  layers.forEach(({ x, y, from, to, write }, i) => {
    const length = to - from;
    const appear = write
      ? `split[on${i}][off${i}];[off${i}]colorchannelmixer=aa=0[none${i}];[none${i}][on${i}]xfade=transition=smoothright:duration=1.4:offset=0`
      : 'fade=in:st=0:d=0.7:alpha=1';
    const rise = write ? `${y}` : `'${y}+18*pow(max(0,1-(t-${from.toFixed(2)})/0.9),2)'`;
    steps.push(
      `[${i + 4}]${still(length)},${appear},fade=out:st=${(length - 0.5).toFixed(2)}:d=0.5:alpha=1,setpts=PTS+${from.toFixed(2)}/TB[l${i}]`,
      `[v${i}][l${i}]overlay=x=${x}:y=${rise}:eof_action=pass[v${i + 1}]`,
    );
  });
  steps.push(
    `[3]${still(2.4, 'yuva420p')},setpts=PTS+${shineAt.toFixed(2)}/TB[shine]`,
    `[v${layers.length}][shine]overlay=x='-900+(t-${shineAt.toFixed(2)})*850':y=0:eof_action=pass,fade=out:st=${(lasts - 0.5).toFixed(2)}:d=0.5:color=white,format=yuv420p[film]`,
  );
  return [
    ...inputs,
    // Une piste muette : sans elle, WhatsApp et Instagram prennent la vidéo pour une image animée.
    '-f', 'lavfi', '-t', `${lasts}`, '-i', 'anullsrc=r=44100:cl=stereo',
    '-filter_complex', steps.join(';'), '-map', '[film]', '-map', `${layers.length + 4}:a`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', `${FPS}`, '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', '-f', 'mp4', output,
  ];
}
