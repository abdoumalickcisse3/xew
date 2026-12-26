import 'server-only';

import type { CSSProperties } from 'react';
import type { PublicEvent } from '@/lib/api';
import { dayNumber, monthName, readableTime, weekday } from '@/lib/dates';
import styles from '@/lib/styles.json';
import { atPlace, loadFonts, ornament as anyOrnament, paper, WIDTH } from '../shared/draw';

/** L'encre des prénoms : la même que sur le site (themes.css). */
const NAMES: Partial<Record<NonNullable<PublicEvent['style']>, string>> = { BISMILLAH_OR: '#1f1b16', TERANGA_VERT: '#1f4a3c', NUIT_DOREE: '#f1e6cb', ALLIANCE_ROSE: '#5a222c', CORNICHE_BLEUE: '#173a5e', STUDIO_BLANC: '#1a1a1a', PORTES_BORDEAUX: '#74172c', ENVELOPPE_LUMIERE: '#65400f', NOEUD_EMERAUDE: '#0b3b2a', PORTAIL_BOUGAINVILLIERS: '#a80f52', COFFRET_NACRE: '#9c3350', NUIT_LANTERNES: '#f1cf86', MOUCHARABIEH: '#0b4a38', MANUSCRIT_ENLUMINE: '#16307c' };

export const ornament = (file: string, colors?: [string, string]) => anyOrnament(`ivoire-et-or/${file}`, colors);

/** Tout ce que l'affiche et la vidéo partagent : couleurs, polices, ornements, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number, { grain = false } = {}) {
  const style = event.style ?? 'BISMILLAH_OR';
  const c = styles[style];
  const ink = NAMES[style] ?? c.ink;
  const tint: [string, string] | undefined = style === 'BISMILLAH_OR' || style === 'NUIT_DOREE' ? undefined : [c.ink, c.frame];
  const [[back, top, bottom, bismillah, rings, divider, godWilling], fonts] = await Promise.all([
    Promise.all([
      paper(c.back, c.tile, grain), ornament('frame.png', tint), ornament('frame_b.png', tint), ornament('bism.png', tint),
      ornament('rings.png'), ornament('divider.png', tint), ornament('volonte.png', [ink, ink]),
    ]),
    loadFonts(),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const muslim = event.religion === 'MUSLIM';
  const main = event.moments.find((m) => m.main);
  const first = event.names.map((n) => n.split(' ')[0] ?? '');

  const gold = `linear-gradient(100deg, ${c.ink}, ${c.frame} 48%, ${c.ink})`;
  const golden: CSSProperties = { backgroundImage: gold, backgroundClip: 'text', color: 'transparent' };
  const cinzel: CSSProperties = { fontFamily: 'Cinzel', fontWeight: 600, letterSpacing: u(3.6), color: c.accent, textTransform: 'uppercase' };
  const side = { position: 'absolute' as const, top: u(150), bottom: u(150), width: u(2), backgroundImage: `linear-gradient(${c.frame}00, ${c.frame} 15%, ${c.frame} 85%, ${c.frame}00)` };
  const drawn = (src: string, w: number, h: number) => <img src={src} alt="" width={u(w)} height={u(h)} />;

  return {
    c, ink, u, muslim, main, first, gold, cinzel, drawn,
    fonts,
    fullNames: event.names.some((n) => n.includes(' ')) ? event.names.join(' & ') : undefined,
    paper: (height: number) => <img src={back} alt="" width={width} height={height} style={{ position: 'absolute', top: 0, left: 0 }} />,
    frame: (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex' }}>
        <div style={{ position: 'absolute', top: u(24), left: u(30), display: 'flex' }}>{drawn(top, 1020, 157)}</div>
        <div style={{ position: 'absolute', bottom: u(24), left: u(30), display: 'flex' }}>{drawn(bottom, 1020, 157)}</div>
        <div style={{ ...side, left: u(52) }} />
        <div style={{ ...side, right: u(52) }} />
      </div>
    ),
    bismillah: (w: number) => drawn(bismillah, w, w * 0.323),
    divider: (w: number) => drawn(divider, w, w * 0.177),
    rings: (w: number) => <img src={rings} alt="" width={u(w)} height={u(w * 0.8)} style={style === 'STUDIO_BLANC' ? { filter: 'grayscale(1)' } : {}} />,
    godWilling: drawn(godWilling, 198, 60),
    /** Deux longs prénoms rétrécissent au lieu de sortir du cadre. */
    names: (largest: number) => {
      const size = Math.min(largest, 1720 / Math.max(first.join('').length + 3, 1));
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: u(20), fontFamily: 'Great Vibes', fontSize: u(size), lineHeight: 1.25, color: ink }}>
          <div>{first[0]}</div>
          {first[1] && <div style={{ ...golden, padding: `0 ${u(size * 0.04)}px 0 ${u(size * 0.16)}px` }}>&</div>}
          {first[1] && <div>{first[1]}</div>}
        </div>
      );
    },
    /** Le jour de la semaine, la date dans son arche, puis l'heure. */
    day: (padding = 24) => {
      if (!main?.date) return null;
      const [month = '', year] = monthName(main.date).split(' ');
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(28) }}>
          <div style={{ ...cinzel, display: 'flex', width: u(270), justifyContent: 'flex-end', fontSize: u(30) }}>{weekday(main.date)}</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(166), padding: `${u(padding)}px 0 ${u(12)}px`, border: `${u(2)}px solid ${c.frame}`, borderRadius: `${u(83)}px ${u(83)}px ${u(8)}px ${u(8)}px`, fontWeight: 500, fontSize: u(22), letterSpacing: u(3), lineHeight: 1.1, color: ink }}>
            <div style={{ textTransform: 'uppercase', fontSize: u(month.length > 8 ? 18 : 22) }}>{month}</div>
            <div style={{ fontWeight: 600, fontSize: u(74), letterSpacing: 0 }}>{dayNumber(main.date)}</div>
            <div>{year}</div>
          </div>
          <div style={{ ...cinzel, display: 'flex', width: u(270), fontSize: u(30) }}>{main.time ? `À ${readableTime(main.time)}` : muslim ? 'Inch’Allah' : ''}</div>
        </div>
      );
    },
    /** Un lieu long passe à la ligne ; un très long rétrécit. */
    place: main?.place && (
      <div style={{ ...cinzel, fontSize: u(main.place.length > 34 ? 27 : 36), lineHeight: 1.2 }}>{atPlace(main.place)}</div>
    ),
    landmark: main?.landmark && <div style={{ fontWeight: 500, fontSize: u(24), color: c.faint }}>{main.landmark}</div>,
  };
}
