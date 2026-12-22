import 'server-only';

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { type CSSProperties } from 'react';
import sharp from 'sharp';
import { encode } from 'uqr';
import type { PublicEvent } from '@/lib/api';
import { dayNumber, monthName, readableTime, weekday } from '@/lib/dates';
import styles from '@/lib/styles.json';

/** L'affiche est dessinée sur 1080 de large, puis agrandie au format demandé. */
const WIDTH = 1080;
/** L'encre des prénoms : la même que sur le site (themes.css). */
const NAMES = { BISMILLAH_OR: '#1f1b16', TERANGA_VERT: '#1f4a3c', NUIT_DOREE: '#f1e6cb', ALLIANCE_ROSE: '#5a222c', CORNICHE_BLEUE: '#173a5e', STUDIO_BLANC: '#1a1a1a' };

const font = (file: string) => readFile(join(process.cwd(), 'assets/fonts', file));

/** Les ornements d'origine sont dorés. Ailleurs, le dessin sert de pochoir à un dégradé dans les couleurs du style. */
async function ornament(file: string, colors?: [string, string]) {
  const path = join(process.cwd(), 'assets/ivoire-et-or', file);
  if (!colors) return `data:image/png;base64,${(await readFile(path)).toString('base64')}`;
  const { width, height } = await sharp(path).metadata();
  const [edge, middle] = colors;
  const paint = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><linearGradient id="g"><stop stop-color="${edge}"/><stop offset=".5" stop-color="${middle}"/><stop offset="1" stop-color="${edge}"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const png = await sharp(paint).ensureAlpha().composite([{ input: path, blend: 'dest-in' }]).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

const FONTS = [
  ['Great Vibes', 'great-vibes-latin-400-normal.woff', 400, 'normal'],
  ['Jost', 'jost-latin-400-normal.woff', 400, 'normal'],
  ['Jost', 'jost-latin-500-normal.woff', 500, 'normal'],
  ['Jost', 'jost-latin-600-normal.woff', 600, 'normal'],
  ['Cinzel', 'cinzel-latin-600-normal.woff', 600, 'normal'],
  ['Cormorant', 'cormorant-garamond-latin-500-italic.woff', 500, 'italic'],
] as const;
const PIN = 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z';

/** « À Keur Massar », mais « Cathédrale Notre-Dame » : devant un bâtiment, « À » tout seul est une faute. */
const VENUE = /^(chez|au |aux |à |la |le |les |l[’']|cath|église|eglise|mosquée|mosquee|salle|h[oô]tel|restaurant|mairie|villa|maison|domicile|centre|complexe|grande|place|terrain|jardin)/i;

/** Un seul tracé pour tout le QR code : chaque case noire est un petit carré. */
const qrPath = ({ data }: { data: boolean[][] }) => data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ''))).join('');

/** L'affiche de Mamadou et Fatou, remplie par la fiche. Avec une photo, c'est l'invitation ; sans photo, l'annonce avec les alliances. */
export async function drawInvitation(event: PublicEvent, { width, height }: { width: number; height: number }, photo: string | undefined, headers: Record<string, string>) {
  const style = event.style ?? 'BISMILLAH_OR';
  const c = styles[style];
  const names = NAMES[style];
  const tint: [string, string] | undefined = style === 'BISMILLAH_OR' || style === 'NUIT_DOREE' ? undefined : [c.ink, c.frame];
  const [[top, bottom, bismillah, rings, divider, godWilling], files] = await Promise.all([
    Promise.all([
      ornament('frame.png', tint), ornament('frame_b.png', tint), ornament('bism.png', tint),
      ornament('rings.png'), ornament('divider.png', tint), ornament('volonte.png', [names, names]),
    ]),
    Promise.all(FONTS.map(([, file]) => font(file))),
  ]);
  const s = width / WIDTH;
  const u = (n: number) => n * s;
  const tall = height / width > 1.6;
  const muslim = event.religion === 'MUSLIM';
  const main = event.moments.find((m) => m.main);
  const first = event.names.map((n) => n.split(' ')[0] ?? '');
  const complete = event.names.some((n) => n.includes(' '));
  const [month, year] = main?.date ? monthName(main.date).split(' ') : [];
  const link = event.site ? `${process.env.XEW_WEB_URL ?? 'http://localhost:3000'}/i/${event.slug}` : undefined;
  const code = link && encode(link, { ecc: 'M', border: 0 });

  const gold = `linear-gradient(100deg, ${c.ink}, ${c.frame} 48%, ${c.ink})`;
  const golden: CSSProperties = { backgroundImage: gold, backgroundClip: 'text', color: 'transparent' };
  const drawn = (src: string, w: number, h: number) => <img src={src} alt="" width={u(w)} height={u(h)} />;
  const side = { position: 'absolute' as const, top: u(150), bottom: u(150), width: u(2), backgroundImage: `linear-gradient(${c.frame}00, ${c.frame} 15%, ${c.frame} 85%, ${c.frame}00)` };
  const cinzel: CSSProperties = { fontFamily: 'Cinzel', fontWeight: 600, letterSpacing: u(3.6), color: c.accent, textTransform: 'uppercase' };
  // Deux longs prénoms rétrécissent au lieu de sortir du cadre.
  const nameSize = Math.min(photo ? 112 : 128, 1720 / Math.max(first.join('').length + 3, 1));
  const arch = tall ? { width: 440, height: 530 } : { width: 330, height: 372 };
  const bism = photo ? (tall ? 390 : 300) : 560;
  const gap = tall ? 1 : 0.55;

  const day = main?.date && (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(28), marginTop: u(26 * gap) }}>
      <div style={{ ...cinzel, display: 'flex', width: u(270), justifyContent: 'flex-end', fontSize: u(30) }}>{weekday(main.date)}</div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(166), padding: `${u(tall ? 24 : 18)}px 0 ${u(12)}px`, border: `${u(2)}px solid ${c.frame}`, borderRadius: `${u(83)}px ${u(83)}px ${u(8)}px ${u(8)}px`, fontWeight: 500, fontSize: u(22), letterSpacing: u(3), lineHeight: 1.1, color: names }}>
        <div style={{ textTransform: 'uppercase', fontSize: u((month?.length ?? 0) > 8 ? 18 : 22) }}>{month}</div>
        <div style={{ fontWeight: 600, fontSize: u(74), letterSpacing: 0 }}>{dayNumber(main.date)}</div>
        <div>{year}</div>
      </div>
      <div style={{ ...cinzel, display: 'flex', width: u(270), fontSize: u(30) }}>{main.time ? `À ${readableTime(main.time)}` : muslim ? 'Inch’Allah' : ''}</div>
    </div>
  );
  // Un lieu long passe à la ligne ; un très long rétrécit.
  const placeSize = (main?.place?.length ?? 0) > 34 ? 27 : 36;
  const where = main?.place && (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: code ? 'flex-start' : 'center', textAlign: code ? 'left' : 'center', width: u(code ? 480 : 820) }}>
      <div style={{ ...cinzel, fontSize: u(placeSize), lineHeight: 1.2 }}>{VENUE.test(main.place) ? main.place : `À ${main.place}`}</div>
      {main.landmark && <div style={{ marginTop: u(8), fontWeight: 500, fontSize: u(24), color: c.faint }}>{main.landmark}</div>}
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', position: 'relative', backgroundColor: c.back, fontFamily: 'Jost', fontWeight: 400, color: c.text }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', backgroundImage: `radial-gradient(circle at 50% 38%, ${c.back} 25%, ${c.tile} 100%)` }} />
        <div style={{ position: 'absolute', top: u(24), left: u(30), display: 'flex' }}>{drawn(top, 1020, 157)}</div>
        <div style={{ position: 'absolute', bottom: u(24), left: u(30), display: 'flex' }}>{drawn(bottom, 1020, 157)}</div>
        <div style={{ ...side, left: u(52) }} />
        <div style={{ ...side, right: u(52) }} />

        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width, height, padding: `${u(tall ? 150 : 128)}px ${u(80)}px ${u(tall ? 150 : 128)}px`, textAlign: 'center' }}>
          {muslim && drawn(bismillah, bism, bism * 0.323)}
          <div style={{ marginTop: u(6), fontSize: u(photo ? 24 : 28) }}>Avec la bénédiction de leurs familles</div>

          {photo && (
            <div style={{ display: 'flex', marginTop: u(18 * gap), padding: u(9), border: `${u(2)}px solid ${c.frame}88`, borderRadius: `${u(260)}px ${u(260)}px ${u(30)}px ${u(30)}px` }}>
              <img src={photo} alt="" width={u(arch.width)} height={u(arch.height)} style={{ objectFit: 'cover', objectPosition: '50% 20%', border: `${u(3)}px solid ${c.frame}`, borderRadius: `${u(250)}px ${u(250)}px ${u(22)}px ${u(22)}px` }} />
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: u(20), marginTop: u(photo ? 14 * gap : 44 * gap), fontFamily: 'Great Vibes', fontSize: u(nameSize), lineHeight: 1.25, color: names }}>
            <div>{first[0]}</div>
            {first[1] && <div style={{ ...golden, padding: `0 ${u(nameSize * 0.04)}px 0 ${u(nameSize * 0.16)}px` }}>&</div>}
            {first[1] && <div>{first[1]}</div>}
          </div>
          {complete && <div style={{ fontFamily: 'Cormorant', fontStyle: 'italic', fontWeight: 500, fontSize: u(photo ? 30 : 36), color: names }}>{event.names.join(' & ')}</div>}
          {!photo && (
            <div style={{ display: 'flex', alignItems: 'center', gap: u(14), marginTop: u(26 * gap) }}>
              {drawn(divider, 300, 49)}
              <img src={rings} alt="" width={u(150)} height={u(120)} style={style === 'STUDIO_BLANC' ? { filter: 'grayscale(1)' } : {}} />
              {drawn(divider, 300, 49)}
            </div>
          )}
          <div style={{ marginTop: u((photo ? 12 : 34) * gap), fontSize: u(photo ? 27 : 31) }}>ont l’honneur de vous inviter à leur mariage</div>
          {muslim && <img src={godWilling} alt="" width={u(198)} height={u(60)} style={{ marginTop: u(4) }} />}
          {day}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(40), marginTop: u((photo ? 24 : 56) * gap), width: u(860) }}>
            {where}
            {code && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: u(14), background: '#fff', border: `${u(2)}px solid ${c.frame}`, borderRadius: u(18) }}>
                <svg width={u(tall ? 166 : 150)} height={u(tall ? 166 : 150)} viewBox={`0 0 ${code.size} ${code.size}`}><path d={qrPath(code)} fill="#1f1b16" /></svg>
                <div style={{ marginTop: u(8), fontWeight: 600, fontSize: u(15), letterSpacing: u(0.9), color: '#4a3818' }}>ITINÉRAIRE & RSVP</div>
              </div>
            )}
          </div>
          {tall && code && (
            <div style={{ display: 'flex', alignItems: 'center', gap: u(14), marginTop: u(26), padding: `${u(18)}px ${u(44)}px`, borderRadius: u(99), backgroundImage: gold, color: c.onInk, fontWeight: 600, fontSize: u(28), letterSpacing: u(1.1) }}>
              <svg width={u(30)} height={u(30)} viewBox="0 0 24 24"><path d={PIN} fill={c.onInk} /></svg>
              Itinéraire & confirmer ma présence
            </div>
          )}
        </div>
        <div style={{ position: 'absolute', bottom: u(14), left: 0, width, display: 'flex', justifyContent: 'center', fontSize: u(15), color: c.faint }}>fait avec xew</div>
      </div>
    ),
    { width, height, headers, fonts: FONTS.map(([name, , weight, style], i) => ({ name, data: files[i]!, weight, style })) },
  );
}
