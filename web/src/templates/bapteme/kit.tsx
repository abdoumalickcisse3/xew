import 'server-only';

import { join } from 'node:path';
import sharp from 'sharp';
import type { Moment, PublicEvent } from '@/lib/api';
import { cropPhoto, loadFonts, ornament, WIDTH } from '../shared/draw';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { baptismPosterFacts } from './facts';
import { SCENE, type Theme } from './theme';

/** La hauteur de la scène sur l'affiche haute, et sur la feuille A5. Elle finit en fondu dans le papier. */
export const TOP = { tall: 1010, print: 740 };

/** La photo, coupée en rond. */
async function roundPhoto(photo: string, size: number) {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="50%" cy="50%" r="50%"/></svg>`);
  const png = await sharp(await (await cropPhoto(photo, size, size)).png().toBuffer()).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** Ce que l'affiche et la vidéo partagent : la scène du modèle, la photo ronde et les couleurs. */
export async function loadKit(event: PublicEvent, theme: Theme, width: number, photo?: string) {
  const facts = baptismPosterFacts(event);
  const u = (n: number) => (n * width) / WIDTH;
  const { medal, colors } = theme;
  const [tall, print, fonts, portrait] = await Promise.all([
    ornament(`bapteme/${theme.id}/affiche.jpg`), ornament(`bapteme/${theme.id}/feuille.jpg`), loadFonts(), photo ? roundPhoto(photo, Math.round(u(medal.r * 2))) : undefined,
  ]);

  return {
    ...facts, u, fonts, paper: colors,
    /** La scène, fondue en bas dans le papier. */
    top: (high: boolean) => {
      const height = high ? TOP.tall : TOP.print;
      const r = medal.r * (high ? 1 : 0.86);
      const y = medal.y - (high ? theme.crop.tall : theme.crop.print);
      return (
        <div style={{ position: 'relative', display: 'flex', flexShrink: 0, width, height: u(height) }}>
          <img src={high ? tall : print} alt="" width={width} height={u(height)} />
          {portrait && (
            <div style={{ position: 'absolute', left: u(medal.x - r - 14), top: u(y - r - 14), width: u(r * 2 + 28), height: u(r * 2 + 28), display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: `linear-gradient(135deg, #8f6526, #ffeab4 40%, #b9863a 70%, #f3d896)`, boxShadow: `0 ${u(12)}px ${u(34)}px #0007` }}>
              <img src={portrait} alt="" width={u(r * 2)} height={u(r * 2)} />
            </div>
          )}
        </div>
      );
    },
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="0 0 48 48"><path d={MOMENT_PATHS[momentKind(m.name, facts.religion)]} fill="none" stroke={theme.colors.line} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  };
}

/** Un fichier du modèle, pour ffmpeg. */
export const asset = (theme: Theme, name: string) => join(process.cwd(), 'assets/bapteme', theme.id, name);
export const SCENE_CUT = SCENE.height - 1920;
