import 'server-only';

import { join } from 'node:path';
import type { CSSProperties, ReactNode } from 'react';
import sharp, { type Sharp } from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { cropPhoto, loadFonts, ornament, WIDTH } from '../shared/draw';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { baptismPosterFacts, nameFit } from './facts';
import { MARGIN, SCENE, type Theme, type Zone } from './theme';

/** Un fichier du modèle, sur le disque. */
export const asset = (theme: Theme, name: string) => join(process.cwd(), 'assets/bapteme', theme.id, name);
const jpeg = async (image: Sharp) => `data:image/jpeg;base64,${(await image.jpeg({ quality: 92 }).toBuffer()).toString('base64')}`;

/** La photo, coupée en rond. */
async function roundPhoto(photo: string, size: number) {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="50%" cy="50%" r="50%"/></svg>`);
  const png = await sharp(await (await cropPhoto(photo, size, size)).png().toBuffer()).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** La photo dans l'arche : posée sur la scène, puis recouverte par le cadre et ses fleurs. */
async function archPhoto(theme: Theme, photo: string, { left, top, width, height }: { left: number; top: number; width: number; height: number }) {
  const portrait = await (await cropPhoto(photo, width, height)).png().toBuffer();
  return jpeg(sharp(asset(theme, 'scene.jpg')).composite([{ input: portrait, left, top: top + MARGIN }, { input: asset(theme, 'cadre.webp'), left: 0, top: 0 }]));
}

/** Ce que l'affiche et la vidéo partagent : la scène du modèle, la photo, les mots écrits dessus et les couleurs. */
export async function loadKit(event: PublicEvent, theme: Theme, width: number, photo?: string) {
  const facts = baptismPosterFacts(event);
  const u = (n: number) => (n * width) / WIDTH;
  const { colors, photo: spot } = theme;
  const [scene, fonts, medal] = await Promise.all([
    photo && spot.shape === 'arch' ? archPhoto(theme, photo, spot) : ornament(`bapteme/${theme.id}/scene.jpg`),
    loadFonts(), photo && spot.shape === 'medal' ? roundPhoto(photo, Math.round(u(spot.r * 2))) : undefined,
  ]);
  const { lines, named, hosts, invite, sponsors } = facts;

  return {
    ...facts, u, fonts, paper: colors,
    scene: (lift: number) => <img src={scene} alt="" width={width} height={u(SCENE.height)} style={{ position: 'absolute', left: 0, top: u(-lift - MARGIN) }} />,
    /** La photo ronde, dans son anneau doré. */
    medal: (lift: number) => medal && spot.shape === 'medal' && (
      <div style={{ position: 'absolute', left: u(spot.x - spot.r - 11), top: u(spot.y - lift - spot.r - 11), width: u(spot.r * 2 + 22), height: u(spot.r * 2 + 22), display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: 'linear-gradient(135deg, #9a7030, #fdeab8 40%, #bf9147 70%, #f3d896)', boxShadow: `0 ${u(10)}px ${u(28)}px #0006` }}>
        <img src={medal} alt="" width={u(spot.r * 2)} height={u(spot.r * 2)} />
      </div>
    ),
    /** Les mots du faire-part à leur place sur la scène, en morceaux que la vidéo fait venir l'un après l'autre. */
    words: ({ top, bottom, width: wide }: Zone, lift: number, end: ReactNode, only?: number) => {
      const room = bottom - top;
      const size = nameFit(lines, theme, { width: wide, height: room * 0.42 }, 200) * (named ? 1 : 0.86);
      const show = (i: number): CSSProperties => (only === undefined || only === i ? {} : { opacity: 0 });
      return (
        <div style={{ position: 'absolute', left: u((WIDTH - wide) / 2), top: u(top - lift), width: u(wide), height: u(room), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: colors.words }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', ...show(0) }}>
            {hosts && <div style={{ textWrap: 'balance', fontWeight: 500, fontSize: u(hosts.length > wide / 18 ? 33 : 38), lineHeight: 1.25 }}>{hosts}</div>}
            <div style={{ marginTop: u(4), fontSize: u(31), lineHeight: 1.3 }}>{invite}</div>
          </div>
          {lines.map((l, i) => <div key={i} style={{ display: 'flex', flexShrink: 0, whiteSpace: 'nowrap', marginTop: u(i ? 0 : 12), fontFamily: theme.font, fontSize: u(size), lineHeight: 1.16 / theme.grow, color: colors.name, ...show(i + 1) }}>{l}</div>)}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: u(16), ...show(lines.length + 1) }}>
            {sponsors && <div style={{ textWrap: 'balance', fontSize: u(27), lineHeight: 1.25, marginBottom: u(12) }}>{`${sponsors.label} : ${sponsors.names.replace(/ (?!et )/g, '\u00a0')}`}</div>}
            {end}
          </div>
        </div>
      );
    },
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="0 0 48 48"><path d={MOMENT_PATHS[momentKind(m.name, facts.religion)]} fill="none" stroke={colors.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  };
}
