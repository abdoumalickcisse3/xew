import 'server-only';

import type { ReactNode } from 'react';
import type { PublicEvent } from '@/lib/api';
import { longDate, readableTime, weekday } from '@/lib/dates';
import { ffmpeg } from '@/lib/ffmpeg';
import { appear, FPS, type Layer, studio, W, H } from '../shared/film';
import { asset, loadKit } from './kit';
import type { Theme } from './theme';

const LASTS = 15;
/** La scène est ouverte, les prénoms peuvent monter. */
const OPEN = 3.6;
/** La carte de la date recouvre la scène à cet instant. */
const TURN = 8.6;
/** Un peu après la fin : rien ne s'efface sur la dernière image, celle qu'on garde. */
const END = LASTS + 1;

/** L'annonce animée d'un baptême. La scène qui s'ouvre est filmée d'avance (decor.mp4) : elle ne contient rien du client. */
export const filmOf = (theme: Theme) => async function filmAnnouncement(event: PublicEvent, output: string, photo?: string) {
  const kit = await loadKit(event, theme, W, photo);
  const { lines, shown, date, place, main } = kit;
  const { back, card, text, soft, title, line, key, onKey } = kit.paper;

  type Item = Omit<Layer, 'file' | 'x' | 'y'> & { node: ReactNode };
  const item = (from: number, to: number, node: ReactNode, write = false): Item => ({ from, to, node, write });
  const framed = photo && theme.photo.shape === 'arch';

  // Tout est mis en page à chaque fois, avec un seul morceau visible : chacun tombe à sa place exacte.
  const words = (only: number) => kit.words(theme.zone, 0, <div style={{ display: 'flex', fontWeight: 500, fontSize: 36 }}>{longDate(date)}</div>, only);
  const first: Item[] = [
    ...(framed ? [item(OPEN - 0.4, TURN + 1, kit.scene(0))] : []),
    item(OPEN + 0.2, TURN + 1, words(0)),
    ...lines.map((_, i) => item(OPEN + 0.8 + i * 0.5, TURN + 1, words(i + 1), true)),
    item(OPEN + 1.9, TURN + 1, words(lines.length + 1)),
    ...(photo && !framed ? [item(OPEN + 1.4, TURN + 1, <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>{kit.medal(0)}</div>)] : []),
  ];

  const crowded = shown.length > 2;
  const together = !shown.some((m) => m.place && m.place !== place);
  const program = [
    ...shown.map((m) => ({ main: `${m.name}${m.time ? ` à ${readableTime(m.time)}` : ''}`, detail: [kit.otherDay(m), kit.ownPlace(m)].filter(Boolean).join(' · ') })),
    ...(together ? [{ main: place, detail: main.landmark ?? '' }] : []),
  ];
  const row = (y: number, node: ReactNode, style = {}) => <div style={{ position: 'absolute', top: y, left: 100, width: W - 200, display: 'flex', justifyContent: 'center', textAlign: 'center', ...style }}>{node}</div>;
  const second: Item[] = [
    item(TURN + 0.7, END, row(440, weekday(date), { fontFamily: theme.font, fontSize: 104 * theme.grow, lineHeight: 1.3 / theme.grow, color: title })),
    item(TURN + 1.1, END, row(592, <div style={{ display: 'flex', padding: '14px 48px 17px', borderRadius: 50, background: key, color: onKey, fontWeight: 500, fontSize: 50 }}>{longDate(date).replace(/^\S+\s/, '')}</div>)),
    ...program.map((_, i) => item(TURN + 1.9 + i * 0.45, END, (
      <div style={{ position: 'absolute', top: 730, left: 130, width: 820, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: crowded ? 22 : 34, textAlign: 'center' }}>
        {program.map((p, j) => (
          <div key={j} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 820, opacity: i === j ? 1 : 0 }}>
            <div style={{ fontWeight: 500, fontSize: crowded ? 41 : 46, lineHeight: 1.22, color: j === shown.length ? title : text, lineClamp: 2 }}>{p.main}</div>
            {p.detail && <div style={{ fontSize: crowded ? 31 : 35, lineHeight: 1.25, color: soft, lineClamp: crowded ? 1 : 2 }}>{p.detail}</div>}
          </div>
        ))}
      </div>
    ))),
    item(TURN + 3.8, END, row(1330, 'Vous nous ferez honneur', { fontFamily: theme.font, fontSize: 72 * theme.grow, lineHeight: 1.3 / theme.grow, color: title })),
  ];
  /** Une carte du même papier, posée sur la scène qu'on devine encore autour. */
  const page = (
    <div style={{ display: 'flex', position: 'relative', width: W, height: H, background: back }}>
      {kit.scene(0)}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', background: `${back}8c` }} />
      <div style={{ position: 'absolute', left: 70, top: 330, width: W - 140, height: 1200, borderRadius: 48, background: card, boxShadow: `0 30px 80px #0004, inset 0 0 0 14px ${card}, inset 0 0 0 16px ${line}` }} />
    </div>
  );

  await studio(kit.fonts, async ({ save, cut }) => {
    const layers: Layer[] = [];
    const add = async (items: Item[]) => {
      for (const { node, ...times } of items) layers.push({ ...(await cut(`${layers.length}.png`, node)), ...times });
    };
    await add(first);
    layers.push({ file: await save('date.png', page), x: 0, y: 0, from: TURN, to: END });
    await add(second);
    await ffmpeg([
      '-i', asset(theme, 'decor.mp4'), ...layers.flatMap((l) => ['-i', l.file]), '-i', asset(theme, 'musique.m4a'),
      // Le décor s'arrête sous la page de la date : sa dernière image attend la fin.
      '-filter_complex', [`[0:v]fps=${FPS},tpad=stop_mode=clone:stop_duration=${LASTS},setpts=PTS-STARTPTS,format=yuv420p[v0]`, ...appear(layers, 1), `[v${layers.length}]format=yuv420p[film]`].join(';'),
      '-map', '[film]', '-map', `${layers.length + 1}:a`, '-t', `${LASTS}`,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', `${FPS}`, '-c:a', 'copy', '-movflags', '+faststart', '-f', 'mp4', output,
    ]);
  });
};
