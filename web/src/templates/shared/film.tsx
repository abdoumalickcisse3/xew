import 'server-only';

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import sharp from 'sharp';
import type { loadFonts } from './draw';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** Une image posée dans la vidéo, de `from` à `to` secondes. `write` la découvre de gauche à droite, comme une plume. */
export type Layer = { file: string; x: number; y: number; from: number; to: number; write?: boolean };

type Studio = {
  folder: string;
  /** Dessine un écran entier et donne son fichier. */
  save: (name: string, node: ReactNode) => Promise<string>;
  /** Pareil, réduit à son dessin : il coûte bien moins cher à animer qu'un écran entier. */
  cut: (name: string, node: ReactNode) => Promise<{ file: string; x: number; y: number }>;
};

/** Un dossier de travail pour une vidéo, effacé à la fin quoi qu'il arrive. */
export async function studio(fonts: Awaited<ReturnType<typeof loadFonts>>, work: (s: Studio) => Promise<void>) {
  const folder = await mkdtemp(join(tmpdir(), 'xew-video-'));
  const draw = async (node: ReactNode) => {
    const image = new ImageResponse(<div style={{ width: W, height: H, display: 'flex', position: 'relative', fontFamily: 'Jost', fontWeight: 400 }}>{node}</div>, { width: W, height: H, fonts });
    return Buffer.from(await image.arrayBuffer());
  };
  const write = async (name: string, bytes: Buffer) => {
    const file = join(folder, name);
    await writeFile(file, bytes);
    return file;
  };
  try {
    await work({
      folder,
      save: async (name, node) => write(name, await draw(node)),
      cut: async (name, node) => {
        const { data, info } = await sharp(await draw(node)).trim({ background: '#00000000', threshold: 1 }).png().toBuffer({ resolveWithObject: true });
        return { file: await write(name, data), x: -(info.trimOffsetLeft ?? 0), y: -(info.trimOffsetTop ?? 0) };
      },
    });
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

/** Une image fixe qui dure : lue une fois puis répétée en mémoire, car la relire à chaque trame doublait le temps. */
export const still = (seconds: number, format = 'rgba') => `format=${format},loop=loop=${Math.round(seconds * FPS) - 1}:size=1,setpts=N/${FPS}/TB,fps=${FPS}`;

/**
 * Les étapes ffmpeg qui posent les images l'une après l'autre, de [v0] à [v‹nombre d'images›].
 * Chaque élément monte de quelques points en apparaissant, puis s'efface. `input` est le numéro de la première image.
 */
export const appear = (layers: Layer[], input: number) => layers.flatMap(({ x, y, from, to, write }, i) => {
  const length = to - from;
  const entrance = write
    ? `split[on${i}][off${i}];[off${i}]colorchannelmixer=aa=0[none${i}];[none${i}][on${i}]xfade=transition=smoothright:duration=1.4:offset=0`
    : 'fade=in:st=0:d=0.7:alpha=1';
  const rise = write ? `${y}` : `'${y}+18*pow(max(0,1-(t-${from.toFixed(2)})/0.9),2)'`;
  return [
    `[${i + input}]${still(length)},${entrance},fade=out:st=${(length - 0.5).toFixed(2)}:d=0.5:alpha=1,setpts=PTS+${from.toFixed(2)}/TB[l${i}]`,
    `[v${i}][l${i}]overlay=x=${x}:y=${rise}:eof_action=pass[v${i + 1}]`,
  ];
});
