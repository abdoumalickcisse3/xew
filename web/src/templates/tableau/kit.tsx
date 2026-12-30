import 'server-only';

import { join } from 'node:path';
import type { CSSProperties, ReactNode } from 'react';
import sharp, { type Sharp } from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { longDate } from '@/lib/dates';
import { cropPhoto, loadFonts, ornament, WIDTH } from '../shared/draw';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { headlineFit, nameFit, paperFacts, written } from './facts';
import { MARGIN, SCENE, type Theme, type Zone } from './theme';

/** Un fichier du modèle, sur le disque. */
export const asset = (theme: Theme, name: string) => join(process.cwd(), 'assets', theme.id, name);
const jpeg = async (image: Sharp) => `data:image/jpeg;base64,${(await image.jpeg({ quality: 92 }).toBuffer()).toString('base64')}`;

/** La photo, coupée en rond. */
async function roundPhoto(photo: string, size: number) {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="50%" cy="50%" r="50%"/></svg>`);
  const png = await sharp(await (await cropPhoto(photo, size, size)).png().toBuffer()).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** La photo dans son cadre : posée sur la scène, puis recouverte par les bords du cadre. */
async function framedPhoto(theme: Theme, photo: string, { left, top, width, height, gray }: { left: number; top: number; width: number; height: number; gray?: boolean }) {
  const cut = await cropPhoto(photo, width, height);
  // L'encre d'un journal n'est jamais tout à fait noire, ni son papier tout à fait blanc.
  const portrait = await (gray ? cut.grayscale().linear(0.72, 38).tint({ r: 214, g: 204, b: 186 }) : cut).png().toBuffer();
  return jpeg(sharp(asset(theme, 'scene.jpg')).composite([{ input: portrait, left, top: top + MARGIN }, { input: asset(theme, 'cadre.webp'), left: 0, top: 0 }]));
}

/** Ce que l'affiche et la vidéo partagent : la scène du modèle, la photo, les mots écrits dessus et les couleurs. */
export async function loadKit(event: PublicEvent, theme: Theme, width: number, photo?: string, { picture = 'scene.jpg', photoHeight }: { picture?: string; photoHeight?: number } = {}) {
  const facts = paperFacts(event);
  const u = (n: number) => (n * width) / WIDTH;
  const { colors, photo: spot } = theme;
  const [scene, fonts, medal] = await Promise.all([
    photo && spot.shape === 'arch' ? framedPhoto(theme, photo, photoHeight ? { ...spot, height: photoHeight } : spot) : ornament(`${theme.id}/${picture}`),
    loadFonts(), photo && spot.shape === 'medal' ? roundPhoto(photo, Math.round(u(spot.r * 2))) : undefined,
  ]);
  const { named, hosts, invite, note, number, headline } = facts;
  const lines = written(facts.lines, theme);
  const block = ({ top, bottom, width: wide }: Zone, lift: number): CSSProperties => ({ position: 'absolute', left: u((WIDTH - wide) / 2), top: u(top - lift), width: u(wide), height: u(bottom - top), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: colors.words });
  const said = note && <div style={{ textWrap: 'balance', fontSize: u(27), lineHeight: 1.25, marginBottom: u(12) }}>{[note.label, note.text.replace(/ (?!et )/g, note.label ? '\u00a0' : ' ')].filter(Boolean).join(' : ')}</div>;
  type Show = (i: number) => CSSProperties;

  /** Au dos d'un maillot : le prénom, le numéro qui est l'âge, et ce qu'il faut savoir en petit. */
  const shirt = (zone: Zone, head: Zone | undefined, lift: number, end: ReactNode, show: Show, only?: number) => {
    const room = zone.bottom - zone.top;
    const size = nameFit(lines, theme, { width: zone.width, height: room * (number === undefined ? 0.4 : lines.length > 1 ? 0.3 : 0.18) }, 190);
    const sewn = { fontFamily: theme.font, color: colors.name, lineHeight: 1.05, textShadow: `0 ${u(3)}px ${u(4)}px #02140ccc` };
    return (
      <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
        {head && hosts && (only === undefined || only === 0) && <div style={{ position: 'absolute', left: 0, top: 0, width, height: u(head.bottom - lift + 50), background: 'linear-gradient(#101c05cc, #101c05a6 50%, #101c0500)' }} />}
        {head && hosts && <div style={{ ...block(head, lift), textShadow: `0 ${u(2)}px ${u(8)}px #000c`, ...show(0) }}><div style={{ textWrap: 'balance', fontWeight: 600, fontSize: u(37), lineHeight: 1.2 }}>{hosts}</div><div style={{ fontWeight: 500, fontSize: u(31), lineHeight: 1.35 }}>{invite}</div></div>}
        <div style={block(zone, lift)}>
          {lines.map((l, i) => <div key={i} style={{ display: 'flex', flexShrink: 0, whiteSpace: 'nowrap', fontSize: u(size), ...sewn, ...show(i + 1) }}>{l}</div>)}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: u(number === undefined ? 26 : 0), textShadow: `0 ${u(2)}px ${u(4)}px #02140ccc`, ...show(lines.length + 1) }}>
            {number !== undefined && <div style={{ display: 'flex', fontSize: u(Math.min(room * 0.52, zone.width / (0.7 * String(number).length))), ...sewn }}>{number}</div>}
            {said && <div style={{ display: 'flex', fontWeight: 500, color: colors.title }}>{said}</div>}
            {end}
          </div>
        </div>
      </div>
    );
  };

  /** La une d'un journal : son nom et la date, le grand titre, puis l'invitation. Sous la photo, le jour et le lieu en grand s'il y a la place. */
  const paper = (zone: Zone, head: Zone | undefined, lift: number, show: Show) => (
    <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
      <div style={block(zone, lift)}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', ...show(0) }}>
          <div style={{ display: 'flex', fontFamily: theme.font, fontWeight: 900, fontSize: u(68), lineHeight: 1.1 }}>Le Grand Jour</div>
          <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: u(8), padding: `${u(5)}px 0`, borderTop: `${u(3)}px solid`, borderBottom: `${u(1.5)}px solid`, fontWeight: 500, fontSize: u(26) }}>{longDate(facts.date)}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: u(14), fontFamily: theme.font, fontWeight: 900, fontSize: u(headlineFit(headline, theme, { width: zone.width, height: zone.bottom - zone.top - 232 }, 128)), lineHeight: 1.06, color: colors.name, textWrap: 'balance', ...show(1) }}>{headline}</div>
        <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: u(12), fontWeight: 500, fontSize: u(29), lineHeight: 1.25, textWrap: 'balance', ...show(2) }}>{facts.spoken}</div>
      </div>
      {head && (
        <div style={{ ...block(head, lift), ...show(3) }}>
          <div style={{ display: 'flex', fontFamily: theme.font, fontWeight: 900, fontSize: u(54), lineHeight: 1.2 }}>{longDate(facts.date).replace(/ \d{4}$/, '')}</div>
          <div style={{ display: 'flex', marginTop: u(10), fontWeight: 500, fontSize: u(33) }}>{facts.place}</div>
          {said && facts.hosts && <div style={{ display: 'flex', marginTop: u(16) }}>{said}</div>}
        </div>
      )}
    </div>
  );
  const script = (zone: Zone, lift: number, end: ReactNode, show: Show) => {
    const size = nameFit(lines, theme, { width: zone.width, height: (zone.bottom - zone.top) * 0.42 }, 200) * (named ? 1 : 0.86);
    return (
      <div style={block(zone, lift)}>
        {(hosts || invite) && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', ...show(0) }}>
            {hosts && <div style={{ textWrap: 'balance', fontWeight: 500, fontSize: u(hosts.length > zone.width / 18 ? 33 : 38), lineHeight: 1.25 }}>{hosts}</div>}
            <div style={{ marginTop: u(4), fontSize: u(31), lineHeight: 1.3 }}>{invite}</div>
          </div>
        )}
        {lines.map((l, i) => <div key={i} style={{ display: 'flex', flexShrink: 0, whiteSpace: 'nowrap', marginTop: u(i ? 0 : 12), fontFamily: theme.font, fontSize: u(size), lineHeight: 1.16 / theme.grow, color: colors.name, ...show(i + 1) }}>{l}</div>)}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: u(16), ...show(lines.length + 1) }}>{said}{end}</div>
      </div>
    );
  };

  return {
    ...facts, u, fonts, paper: colors,
    /** Les couleurs de ce qui s'écrit sur une carte. */
    onCard: theme.night ? { text: colors.ink, soft: colors.faint, title: colors.accent } : { text: colors.text, soft: colors.soft, title: colors.title },
    /** Les morceaux que `words` montre un par un, sans les vides. Les prénoms à la main s'écrivent à la plume. */
    parts: theme.layout === 'paper'
      ? [0, 1, 2, 3].map((at) => ({ at, write: false }))
      : [...(hosts || invite ? [{ at: 0, write: false }] : []), ...lines.map((_, i) => ({ at: i + 1, write: !theme.layout })), { at: lines.length + 1, write: false }],
    scene: (lift: number) => <img src={scene} alt="" width={width} height={u(SCENE.height)} style={{ position: 'absolute', left: 0, top: u(-lift - MARGIN) }} />,
    /** La photo ronde, dans son anneau doré. */
    medal: (lift: number, { x, y } = spot.shape === 'medal' ? spot : { x: 0, y: 0 }) => medal && spot.shape === 'medal' && (
      <div style={{ position: 'absolute', left: u(x - spot.r - 11), top: u(y - lift - spot.r - 11), width: u(spot.r * 2 + 22), height: u(spot.r * 2 + 22), display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: 'linear-gradient(135deg, #9a7030, #fdeab8 40%, #bf9147 70%, #f3d896)', boxShadow: `0 ${u(10)}px ${u(28)}px #0006` }}>
        <img src={medal} alt="" width={u(spot.r * 2)} height={u(spot.r * 2)} />
      </div>
    ),
    /** Les mots du faire-part à leur place sur la scène, en morceaux que la vidéo fait venir l'un après l'autre. */
    words: (zone: Zone, lift: number, end: ReactNode, { only, head }: { only?: number; head?: Zone } = {}) => {
      const show: Show = (i) => (only === undefined || only === i ? {} : { opacity: 0 });
      return theme.layout === 'shirt' ? shirt(zone, head, lift, end, show, only) : theme.layout === 'paper' ? paper(zone, head, lift, show) : script(zone, lift, end, show);
    },
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="0 0 48 48"><path d={MOMENT_PATHS[momentKind(m.name, facts.religion)]} fill="none" stroke={theme.night ? colors.title : colors.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  };
}
