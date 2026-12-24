import 'server-only';

import type { Moment, PublicEvent } from '@/lib/api';
import { loadFonts, ornament, WIDTH } from '../shared/draw';
import { posterFacts } from '../shared/facts';
import { MOMENT_PATHS, momentKind } from '../shared/moments';

export const COLORS = { paper: '#fbf6eb', slip: '#fffdf7', brown: '#65400f', gold: '#8a5f1f', shine: '#d79a42', line: '#dfc48d', ink: '#46331b', soft: '#6d583a' };
const { brown, gold, line, slip } = COLORS;

/** L'arche de papier et ses fleurs, telles que dessinées, et l'ouverture où se place la photo. */
export const ARCH = { width: 1200, height: 1300, hole: { x: 210, y: 62, width: 780, height: 1144 } };

/** Ce que l'affiche et la vidéo partagent : les papiers découpés, et les morceaux remplis par la fiche. */
export async function loadKit(event: PublicEvent, width: number) {
  const facts = posterFacts(event);
  const { firstNames, religion } = facts;
  const folder = 'enveloppe-de-lumiere';
  const [arch, garden, damask, bismillah, seal, fonts] = await Promise.all([
    ornament(`${folder}/arche.png`), ornament(`${folder}/jardin.jpg`), ornament(`${folder}/damas.png`), ornament('ivoire-et-or/bism.png'), ornament(`${folder}/sceau.png`), loadFonts(),
  ]);
  const u = (n: number) => (n * width) / WIDTH;
  const { hole } = ARCH;

  return {
    ...facts, u, fonts,
    muslim: religion === 'MUSLIM',
    caps: { fontFamily: 'Marcellus', letterSpacing: u(4), color: gold, textTransform: 'uppercase' as const },
    script: { fontFamily: 'Pinyon Script', color: brown },
    /** Le bazin gaufré, sur toute la feuille, adouci pour laisser lire les petits textes. */
    paper: (w: number, h: number) => <div style={{ position: 'absolute', top: 0, left: 0, width: w, height: h, backgroundColor: COLORS.paper, backgroundImage: `linear-gradient(${COLORS.paper}99, ${COLORS.paper}99), url(${damask})`, backgroundSize: `100% 100%, ${u(135)}px ${u(320)}px` }} />,
    bismillah: (w: number) => <img src={bismillah} alt="" width={u(w)} height={u(w * 0.323)} />,
    /** L'arche haute de `h`, sur la photo du couple ou sur le jardin. `front` seul : la vidéo glisse la photo derrière. */
    arch: (h: number, photo?: string, front = false) => {
      const k = u(h) / ARCH.height;
      return (
        <div style={{ position: 'relative', display: 'flex', flexShrink: 0, width: ARCH.width * k, height: ARCH.height * k }}>
          {!front && <img src={photo ?? garden} alt="" width={hole.width * k} height={hole.height * k} style={{ position: 'absolute', left: hole.x * k, top: hole.y * k, objectFit: 'cover', objectPosition: '50% 25%' }} />}
          <img src={arch} alt="" width={ARCH.width * k} height={ARCH.height * k} style={{ position: 'absolute', left: 0, top: 0 }} />
        </div>
      );
    },
    /** Les initiales pressées dans la cire. `wax` à faux : les lettres seules, pour le sceau déjà filmé. */
    seal: (size: number, wax = true) => {
      const letters = (color: string, shift: number) => (
        <div style={{ position: 'absolute', top: u(shift), left: 0, width: u(size), height: u(size * 0.96), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Pinyon Script', fontSize: u(size * 0.27), color }}>
          {firstNames[0]![0]}
          {firstNames[1] && <div style={{ fontSize: u(size * 0.19), padding: `0 ${u(size * 0.012)}px` }}>&</div>}
          {firstNames[1]?.[0]}
        </div>
      );
      return (
        <div style={{ position: 'relative', display: 'flex', width: u(size), height: u(size) }}>
          {wax && <img src={seal} alt="" width={u(size)} height={u(size)} />}
          {letters('#ffe2a4', size * 0.007)}{letters('#4e2c06', -size * 0.004)}{letters('#643a09', 0)}
        </div>
      );
    },
    icon: (m: Moment, size: number) => (
      <svg width={u(size)} height={u(size)} viewBox="-12 -12 72 72"><circle cx="24" cy="24" r="35" fill={slip} stroke={line} strokeWidth="1.6" /><path d={MOMENT_PATHS[momentKind(m.name, religion)]} fill="none" stroke={gold} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  };
}
