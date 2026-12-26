import 'server-only';

import type { ReactNode } from 'react';
import type { PublicEvent } from '@/lib/api';
import { longDate, readableTime, weekday } from '@/lib/dates';
import { ffmpeg } from '@/lib/ffmpeg';
import { appear, FPS, type Layer, studio, W, H } from '../shared/film';
import { nameFit } from './facts';
import { asset, loadKit, SCENE_CUT, TOP } from './kit';
import type { Theme } from './theme';

const LASTS = 15;
/** La scène est ouverte, les prénoms peuvent monter. */
const OPEN = 3.3;
/** La page de la date recouvre la scène à cet instant. */
const TURN = 8.4;
/** Un peu après la fin : rien ne s'efface sur la dernière image, celle qu'on garde. */
const END = LASTS + 1;

/** L'annonce animée d'un baptême. La scène qui s'ouvre est filmée d'avance (decor.mp4) : elle ne contient rien du client. */
export const filmOf = (theme: Theme) => async function filmAnnouncement(event: PublicEvent, output: string, photo?: string) {
  const kit = await loadKit(event, theme, W, photo);
  const { lines, named, hosts, invite, sponsors, shown, date, place, main } = kit;
  const { name, words, glow, back, text, soft, title, badge, onBadge } = kit.paper;

  type Item = Omit<Layer, 'file' | 'x' | 'y'> & { node: ReactNode };
  const item = (from: number, to: number, node: ReactNode, write = false): Item => ({ from, to, node, write });

  // La même place que sur le site, une fois la scène coupée à la hauteur de la vidéo.
  const top = theme.zone.top - SCENE_CUT * theme.anchor;
  const room = theme.zone.bottom - theme.zone.top;
  const size = nameFit(lines, theme, { width: 900, height: room * 0.56 }, 220) * (named ? 1 : 0.88);
  /** Tout est mis en page à chaque fois, avec un seul morceau visible : chacun tombe à sa place exacte. */
  const wordsOn = (only: number) => {
    const parts = [
      <div key="0" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: only === 0 ? 1 : 0, fontSize: 38, lineHeight: 1.3 }}>
        {hosts && <div style={{ fontWeight: 500, fontSize: hosts.length > 40 ? 36 : 42 }}>{hosts}</div>}
        <div>{invite}</div>
      </div>,
      ...lines.map((l, i) => <div key={`l${i}`} style={{ display: 'flex', opacity: only === i + 1 ? 1 : 0, fontFamily: theme.font, fontSize: size, lineHeight: 1.14 / theme.grow, color: name }}>{l}</div>),
      ...(sponsors ? [<div key="s" style={{ display: 'flex', opacity: only === lines.length + 1 ? 1 : 0, fontSize: 34, marginTop: 10 }}>{`${sponsors.label} : ${sponsors.names}`}</div>] : []),
    ];
    return <div style={{ position: 'absolute', top, left: 60, width: W - 120, height: room, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: words }}>{parts}</div>;
  };
  const halo = (
    <svg style={{ position: 'absolute', top: top - room * 0.16, left: -60 }} width={W + 120} height={room * 1.32} viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs><radialGradient id="halo"><stop offset="0.3" stopColor={glow} stopOpacity="0.86" /><stop offset="0.65" stopColor={glow} stopOpacity="0.6" /><stop offset="1" stopColor={glow} stopOpacity="0" /></radialGradient></defs>
      <rect width="100" height="100" fill="url(#halo)" />
    </svg>
  );
  const first: Item[] = [
    item(OPEN, TURN + 1, halo),
    item(OPEN + 0.2, TURN + 1, wordsOn(0)),
    ...lines.map((_, i) => item(OPEN + 0.8 + i * 0.5, TURN + 1, wordsOn(i + 1), true)),
    ...(sponsors ? [item(OPEN + 1.9, TURN + 1, wordsOn(lines.length + 1))] : []),
  ];

  const crowded = shown.length > 2;
  const together = !shown.some((m) => m.place && m.place !== place);
  const program = [
    ...shown.map((m) => ({ main: `${m.name}${m.time ? ` à ${readableTime(m.time)}` : ''}`, detail: [kit.otherDay(m), kit.ownPlace(m)].filter(Boolean).join(' · ') })),
    ...(together ? [{ main: place, detail: main.landmark ?? '' }] : []),
  ];
  const line = (y: number, node: ReactNode, style = {}) => <div style={{ position: 'absolute', top: y, left: 0, width: W, display: 'flex', justifyContent: 'center', textAlign: 'center', ...style }}>{node}</div>;
  const second: Item[] = [
    item(TURN + 0.7, END, line(TOP.tall + 6, weekday(date), { fontFamily: theme.font, fontSize: 92 * theme.grow, lineHeight: 1.3 / theme.grow, color: title })),
    item(TURN + 1.1, END, line(TOP.tall + 132, <div style={{ display: 'flex', padding: '14px 48px 17px', borderRadius: 50, background: badge, color: onBadge, fontWeight: 500, fontSize: 50 }}>{longDate(date).replace(/^\S+\s/, '')}</div>)),
    ...program.map((_, i) => item(TURN + 1.9 + i * 0.45, END, (
      <div style={{ position: 'absolute', top: TOP.tall + 250, left: 100, width: 880, height: 440, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: crowded ? 14 : 26, textAlign: 'center' }}>
        {program.map((p, j) => (
          <div key={j} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 880, opacity: i === j ? 1 : 0 }}>
            <div style={{ fontWeight: 500, fontSize: crowded ? 39 : 44, lineHeight: 1.22, color: j === shown.length ? title : text, lineClamp: 2 }}>{p.main}</div>
            {p.detail && <div style={{ fontSize: crowded ? 30 : 34, lineHeight: 1.25, color: soft, lineClamp: crowded ? 1 : 2 }}>{p.detail}</div>}
          </div>
        ))}
      </div>
    ))),
    item(TURN + 3.8, END, line(TOP.tall + 730, 'Vous nous ferez honneur', { fontFamily: theme.font, fontSize: 68 * theme.grow, lineHeight: 1.3 / theme.grow, color: title })),
  ];

  await studio(kit.fonts, async ({ save, cut }) => {
    const layers: Layer[] = [];
    const add = async (items: Item[]) => {
      for (const { node, ...times } of items) layers.push({ ...(await cut(`${layers.length}.png`, node)), ...times });
    };
    await add(first);
    layers.push({ file: await save('date.png', <div style={{ display: 'flex', width: W, height: H, background: back }}>{kit.top(true)}</div>), x: 0, y: 0, from: TURN, to: END });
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
