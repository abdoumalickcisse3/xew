import 'server-only';

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import type { PublicEvent } from './api';
import { longDate, readableTime } from './dates';
import styles from './styles.json';
import { hasTemplate, templateOf } from '@/templates';
import { mapsUrl, siteUrl } from './links';
import { titleOf } from './title';
import { imagePdf } from './pdf';

/** La story remplit un téléphone. L'autre est une feuille A5 à 300 points par pouce, pour l'imprimeur. */
export const FORMATS = { story: { width: 1080, height: 1920, unit: 1 }, print: { width: 1748, height: 2480, unit: 1.5 }, pdf: { width: 1620, height: 2880, unit: 1.5 } } as const;
type Format = (typeof FORMATS)[keyof typeof FORMATS];

const font = (file: string) => readFile(join(process.cwd(), 'assets/fonts', file));
const TITLES = { WEDDING: 'Nous nous marions', BAPTISM: 'Baptême', BIRTHDAY: 'Anniversaire', OTHER: 'Vous êtes invités' };

/** Le téléphone la garde le temps de passer d'un écran à l'autre. Pour en avoir une neuve, il change l'adresse (?v=). */
const headers = { 'Cache-Control': 'private, max-age=300' };

/** Dessine une affiche dans les couleurs du style choisi. Un mariage, un baptême et un anniversaire ont leurs modèles ; les autres fêtes attendent les leurs. */
export async function drawPoster(event: PublicEvent, format: Format, photo?: string, button?: string) {
  if (hasTemplate(event)) return templateOf(event).drawInvitation(event, format, photo, headers, button);
  const { width, height, unit } = format;
  const [serif, medium, semibold] = await Promise.all([font('YoungSerif_400Regular.ttf'), font('Outfit_500Medium.ttf'), font('Outfit_600SemiBold.ttf')]);
  const c = styles[event.style ?? 'BISMILLAH_OR'];
  const u = (n: number) => n * unit;
  const main = event.moments.find((m) => m.main);
  const names = event.names.map((n) => n.split(' ')[0] ?? '');
  // Un long prénom rétrécit au lieu de sortir du cadre.
  const size = Math.min(photo ? 124 : 168, (width / unit - 260) / (Math.max(...names.map((n) => n.length), 1) * 0.62));
  const caps = { fontSize: u(30), fontWeight: 600, letterSpacing: u(6), textTransform: 'uppercase' as const };

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', padding: u(44), background: c.back, fontFamily: 'Outfit', fontWeight: 500, color: c.text }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: `${u(64)}px ${u(56)}px ${u(44)}px`, border: `${u(3)}px solid ${c.frame}`, borderRadius: u(48), textAlign: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: u(14) }}>
            {event.religion === 'MUSLIM' && <div style={{ ...caps, color: c.accent }}>Bismillah</div>}
            <div style={{ fontSize: u(38), color: c.text }}>{TITLES[event.type]}</div>
          </div>
          {photo && <img src={photo} alt="" width={u(620)} height={u(photo && unit > 1 ? 640 : 800)} style={{ objectFit: 'cover', borderRadius: `${u(310)}px ${u(310)}px ${u(28)}px ${u(28)}px`, border: `${u(4)}px solid ${c.frame}` }} />}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'Young Serif', color: c.ink, lineHeight: 1.12 }}>
            {names.map((n, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {i > 0 && <div style={{ fontSize: u(size * 0.5), color: c.accent }}>&</div>}
                <div style={{ fontSize: u(size) }}>{n}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: u(20) }}>
            {main?.date && <div style={{ ...caps, fontSize: u(36), letterSpacing: u(4) }}>{longDate(main.date)}</div>}
            <div style={{ width: u(200), height: u(3), background: c.frame }} />
            {main?.time && <div style={{ fontSize: u(38) }}>{`À ${readableTime(main.time)}`}</div>}
            {main?.place && <div style={{ fontSize: u(38) }}>{main.place}</div>}
            {main?.landmark && <div style={{ fontSize: u(30), color: c.faint }}>{main.landmark}</div>}
          </div>
          <div style={{ fontSize: u(24), color: c.faint }}>Fait avec xew</div>
        </div>
      </div>
    ),
    {
      width, height,
      fonts: [{ name: 'Young Serif', data: serif, weight: 400 }, { name: 'Outfit', data: medium, weight: 500 }, { name: 'Outfit', data: semibold, weight: 600 }],
      headers,
    },
  );
}

/** L'invitation à envoyer à chaque invité : l'affiche, qui ouvre le site quand on la touche, ou l'itinéraire s'il n'y a pas de site. */
export async function guestInvitation(event: PublicEvent, photo?: string) {
  const link = event.site ? siteUrl(event) : mapsUrl(event);
  const poster = await drawPoster(event, FORMATS.pdf, photo, !event.site && link ? 'Voir l’itinéraire' : undefined);
  const jpeg = await sharp(Buffer.from(await poster.arrayBuffer())).jpeg({ quality: 88 }).toBuffer();
  const title = event.type === 'WEDDING' ? `Invitation de ${titleOf(event)}` : titleOf(event);
  return { jpeg, pdf: imagePdf({ jpeg, width: FORMATS.pdf.width, height: FORMATS.pdf.height, title, link }) };
}
