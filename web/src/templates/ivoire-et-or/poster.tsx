import 'server-only';

import { ImageResponse } from 'next/og';
import { encode } from 'uqr';
import type { PublicEvent } from '@/lib/api';
import { siteUrl } from '@/lib/links';
import { loadKit } from './kit';

const PIN = 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z';

/** Un seul tracé pour tout le QR code : chaque case noire est un petit carré. */
const qrPath = ({ data }: { data: boolean[][] }) => data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ''))).join('');

/** L'affiche de Mamadou et Fatou, remplie par la fiche. Avec une photo, c'est l'invitation ; sans photo, l'annonce avec les alliances. */
export async function drawInvitation(event: PublicEvent, { width, height }: { width: number; height: number }, photo: string | undefined, headers: Record<string, string>, button?: string) {
  const kit = await loadKit(event, width);
  const { c, u, muslim } = kit;
  const tall = height / width > 1.6;
  const code = event.site ? encode(siteUrl(event), { ecc: 'M', border: 0 }) : undefined;
  const action = button ?? (tall && code ? 'Itinéraire & confirmer ma présence' : undefined);
  const arch = tall ? { width: 440, height: 530 } : { width: 330, height: 372 };
  // La feuille à imprimer est moins haute : tout se resserre.
  const gap = tall ? 1 : 0.55;
  const pad = u(tall ? 150 : 128);

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', position: 'relative', backgroundColor: c.back, fontFamily: 'Jost', fontWeight: 400, color: c.text }}>
        {kit.paper(height)}
        {kit.frame}

        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width, height, padding: `${pad}px ${u(80)}px`, textAlign: 'center' }}>
          {muslim && kit.bismillah(photo ? (tall ? 390 : 300) : 560)}
          <div style={{ marginTop: u(6), fontSize: u(photo ? 24 : 28) }}>Avec la bénédiction de leurs familles</div>

          {photo && (
            <div style={{ display: 'flex', marginTop: u(18 * gap), padding: u(9), border: `${u(2)}px solid ${c.frame}88`, borderRadius: `${u(260)}px ${u(260)}px ${u(30)}px ${u(30)}px` }}>
              <img src={photo} alt="" width={u(arch.width)} height={u(arch.height)} style={{ objectFit: 'cover', objectPosition: '50% 20%', border: `${u(3)}px solid ${c.frame}`, borderRadius: `${u(250)}px ${u(250)}px ${u(22)}px ${u(22)}px` }} />
            </div>
          )}

          <div style={{ display: 'flex', marginTop: u((photo ? 14 : 44) * gap) }}>{kit.names(photo ? 112 : 128)}</div>
          {kit.fullNames && <div style={{ fontFamily: 'Cormorant', fontStyle: 'italic', fontWeight: 500, fontSize: u(photo ? 30 : 36), color: kit.ink }}>{kit.fullNames}</div>}
          {!photo && <div style={{ display: 'flex', alignItems: 'center', gap: u(14), marginTop: u(26 * gap) }}>{kit.divider(300)}{kit.rings(150)}{kit.divider(300)}</div>}
          <div style={{ marginTop: u((photo ? 12 : 34) * gap), fontSize: u(photo ? 27 : 31) }}>ont l’honneur de vous inviter à leur mariage</div>
          {muslim && <div style={{ display: 'flex', marginTop: u(4) }}>{kit.godWilling}</div>}
          <div style={{ display: 'flex', marginTop: u(26 * gap) }}>{kit.day(tall ? 24 : 18)}</div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(40), marginTop: u((photo ? 24 : 56) * gap), width: u(860) }}>
            {kit.place && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: u(8), alignItems: code ? 'flex-start' : 'center', textAlign: code ? 'left' : 'center', maxWidth: u(code ? 480 : 820) }}>
                {kit.place}
                {kit.landmark}
              </div>
            )}
            {code && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: u(14), background: '#fff', border: `${u(2)}px solid ${c.frame}`, borderRadius: u(18) }}>
                <svg width={u(tall ? 166 : 150)} height={u(tall ? 166 : 150)} viewBox={`0 0 ${code.size} ${code.size}`}><path d={qrPath(code)} fill="#1f1b16" /></svg>
                <div style={{ marginTop: u(8), fontWeight: 600, fontSize: u(15), letterSpacing: u(0.9), color: '#4a3818' }}>ITINÉRAIRE & RSVP</div>
              </div>
            )}
          </div>
          {action && (
            <div style={{ display: 'flex', alignItems: 'center', gap: u(14), marginTop: u(26), padding: `${u(18)}px ${u(44)}px`, borderRadius: u(99), backgroundImage: kit.gold, color: c.onInk, fontWeight: 600, fontSize: u(28), letterSpacing: u(1.1) }}>
              <svg width={u(30)} height={u(30)} viewBox="0 0 24 24"><path d={PIN} fill={c.onInk} /></svg>
              {action}
            </div>
          )}
        </div>
        <div style={{ position: 'absolute', bottom: u(14), left: 0, width, display: 'flex', justifyContent: 'center', fontSize: u(15), color: c.faint }}>fait avec xew</div>
      </div>
    ),
    { width, height, headers, fonts: kit.fonts },
  );
}
