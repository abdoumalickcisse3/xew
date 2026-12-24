import 'server-only';

import sharp from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { shortDate, weekday } from '@/lib/dates';
import { loadFonts, ornament, paper, WIDTH } from '../shared/draw';
import { invitationFacts } from '../shared/facts';
import { MOMENT_PATHS, momentKind } from '../shared/moments';

export const COLORS = { paper: '#fffcf4', edge: '#f3e8d3', wine: '#74172c', deep: '#4a0d1c', gold: '#c79a4b', line: '#dcc08a', ink: '#3f2b20', soft: '#6b5644', accent: '#8f6426', shine: '#f3d590' };
const { wine, deep, gold, line, ink, soft, accent, shine } = COLORS;

/** Au-delà de quatre moments, l'affiche deviendrait illisible : le site garde le programme complet. */
const MOST = 4;

/** Une arche en plein cintre, dans un cadre de w sur h. */
const arch = (w: number, h: number, inset = 0) => {
  const r = w / 2 - inset;
  return `M${inset} ${h - inset}V${w / 2}a${r} ${r} 0 0 1 ${2 * r} 0V${h - inset}Z`;
};

/** Ce que l'affiche et la vidéo partagent : papier, broderies, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number, { grain = false } = {}) {
  const facts = invitationFacts(event);
  const { moments, main, date, place, firstNames, religion } = facts;
  const [back, corner, bismillah, divider, fonts] = await Promise.all([
    paper(COLORS.paper, COLORS.edge, grain), ornament('portes-bordeaux/corner.png'), ornament('ivoire-et-or/bism.png'), ornament('ivoire-et-or/divider.png'), loadFonts(),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const cinzel = { fontFamily: 'Cinzel', fontWeight: 600, letterSpacing: u(4), color: accent, textTransform: 'uppercase' as const };
  const script = { fontFamily: 'Great Vibes', color: wine };
  const shown = moments.length <= MOST ? moments : moments.filter((m) => m === main || moments.filter((o) => o !== main).indexOf(m) < MOST - 1);
  const initials = firstNames.map((n) => n[0]);

  return {
    ...facts, u, cinzel, script, fonts, shown,
    muslim: religion === 'MUSLIM',
    paper: (w: number, h: number) => <img src={back} alt="" width={w} height={h} style={{ position: 'absolute', top: 0, left: 0 }} />,
    /** Le double filet et les quatre broderies, à `inset` du bord. */
    frame: (w: number, h: number, inset: number, size: number) => (
      <div style={{ position: 'absolute', top: 0, left: 0, width: w, height: h, display: 'flex' }}>
        <div style={{ position: 'absolute', top: u(inset), left: u(inset), right: u(inset), bottom: u(inset), border: `${u(2)}px solid ${gold}` }} />
        <div style={{ position: 'absolute', top: u(inset + 11), left: u(inset + 11), right: u(inset + 11), bottom: u(inset + 11), border: `${u(1)}px solid ${line}` }} />
        {[['left', 'bottom', ''], ['right', 'bottom', 'scaleX(-1)'], ['left', 'top', 'scaleY(-1)'], ['right', 'top', 'rotate(180deg)']].map(([x, y, transform]) => (
          <img key={`${x}${y}`} src={corner} alt="" width={u(size)} height={u(size * 1.0755)} style={{ position: 'absolute', [x!]: u(inset + 6), [y!]: u(inset + 6), ...(transform && { transform }) }} />
        ))}
      </div>
    ),
    bismillah: (w: number) => <img src={bismillah} alt="" width={u(w)} height={u(w * 0.323)} />,
    divider: (w: number) => <img src={divider} alt="" width={u(w)} height={u(w * 0.162)} />,
    /** Le cadre doré de la photo. `photo` absente : les initiales sur fond bordeaux. `hole` laisse passer la photo animée de la vidéo. */
    arch: (w: number, h: number, photo?: string, hole = false) => (
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: u(w + 22), height: u(h + 22) }}>
        <svg width={u(w + 22)} height={u(h + 22)} viewBox={`0 0 ${w + 22} ${h + 22}`} style={{ position: 'absolute', top: 0, left: 0 }}>
          <path d={hole ? `${arch(w + 22, h + 22)}${arch(w + 22, h + 22, 3)}` : arch(w + 22, h + 22)} fill={gold} fillRule="evenodd" />
          <path d={hole ? `${arch(w + 22, h + 22, 3)}${arch(w + 22, h + 22, 11)}` : arch(w + 22, h + 22, 3)} fill={COLORS.paper} fillRule="evenodd" />
          {!photo && !hole && <path d={arch(w + 22, h + 22, 11)} fill={wine} />}
          {!photo && !hole && <path d={arch(w + 22, h + 22, 25)} fill="none" stroke={gold} strokeWidth="2" />}
        </svg>
        {photo && <img src={photo} alt="" width={u(w)} height={u(h)} style={{ objectFit: 'cover', objectPosition: '50% 25%', borderRadius: `${u(w / 2)}px ${u(w / 2)}px 0 0` }} />}
        {!photo && !hole && (
          <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'Great Vibes', fontSize: u(w * 0.29), color: shine, paddingTop: u(h * 0.06) }}>
            {initials[0]}
            {initials[1] && <div style={{ fontSize: u(w * 0.17), padding: `0 ${u(10)}px` }}>&</div>}
            {initials[1]}
          </div>
        )}
      </div>
    ),
    /** La taille d'un prénom seul sur sa ligne, ou des deux ensemble : un long prénom rétrécit au lieu de sortir du cadre. */
    nameSize: (largest: number, room = 860) => Math.min(largest, room / (0.46 * Math.max(...firstNames.map((n) => n.length)))),
    lineSize: (largest: number, room = 860) => Math.min(largest, room / (0.46 * (firstNames.join('').length + 2))),
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="-12 -12 72 72"><circle cx="24" cy="24" r="35" fill={wine} stroke={gold} strokeWidth="1.6" /><path d={MOMENT_PATHS[momentKind(m.name, religion)]} fill="none" stroke={shine} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
    /** Le jour d'un moment, seulement quand ce n'est pas celui du mariage. */
    otherDay: (m: Moment) => (m.date && m.date !== date ? `${weekday(m.date)} ${shortDate(m.date)}` : undefined),
    /** Le lieu d'un moment, seulement quand ce n'est pas celui de la fête ou qu'il faut les distinguer. */
    ownPlace: (m: Moment) => (shown.some((o) => o.place && o.place !== place) ? m.place : undefined),
    ink, soft, deep,
  };
}

/** Recadre la photo du client au format demandé, un peu au-dessus du milieu, là où sont les visages. */
export async function cropPhoto(photo: string, w: number, h: number) {
  const image = sharp(Buffer.from(photo.slice(photo.indexOf(',') + 1), 'base64')).rotate();
  const { data, info } = await image.resize(w, h, { fit: 'outside' }).toBuffer({ resolveWithObject: true });
  return sharp(data).extract({ left: Math.round((info.width - w) / 2), top: Math.round((info.height - h) * 0.25), width: w, height: h });
}
