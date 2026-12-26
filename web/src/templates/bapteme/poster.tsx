import 'server-only';

import { ImageResponse } from 'next/og';
import { encode } from 'uqr';
import type { PublicEvent } from '@/lib/api';
import { longDate, readableTime } from '@/lib/dates';
import { siteUrl } from '@/lib/links';
import { atPlace } from '../shared/draw';
import { qrPath } from '../shared/qr';
import { nameFit } from './facts';
import { loadKit } from './kit';
import type { Theme } from './theme';

/** L'affiche d'un baptême : la scène du modèle en haut, avec la photo du bébé s'il y en a une, et le faire-part dessous. */
export const posterOf = (theme: Theme) => async function drawInvitation(event: PublicEvent, { width, height }: { width: number; height: number }, photo: string | undefined, headers: Record<string, string>, button?: string) {
  const kit = await loadKit(event, theme, width, photo);
  const { u, shown, date, place, main, lines, named, hosts, invite, sponsors } = kit;
  const { back, text, soft, title, line, card, ink, badge, onBadge } = kit.paper;
  const tall = height / width > 1.6;
  const code = event.site ? encode(siteUrl(event), { ecc: 'M', border: 0 }) : undefined;
  const action = button ?? (tall && code ? 'Itinéraire & confirmer ma présence' : undefined);
  const gap = (n: number) => u(tall ? n : n * 0.6);
  const size = nameFit(lines, theme, { width: 900, height: tall ? 200 : 170 }, tall ? 164 : 150);
  const column = Math.floor(920 / Math.max(shown.length, 2));

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', textAlign: 'center', fontFamily: 'Jost', fontWeight: 400, color: text, background: back }}>
        {kit.top(tall)}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width, marginTop: tall ? u(-46) : 0, padding: `0 ${u(60)}px ${u(54)}px` }}>
          {hosts && <div style={{ fontWeight: 500, fontSize: u(hosts.length > 42 ? 30 : 36), lineHeight: 1.25, color: title }}>{hosts}</div>}
          <div style={{ marginTop: gap(4), fontSize: u(29), color: soft }}>{invite}</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: gap(8), fontFamily: theme.font, fontSize: u(named ? size : size * 0.82), lineHeight: 1.12 / theme.grow, color: title }}>
            {lines.map((l, i) => <div key={i} style={{ display: 'flex' }}>{l}</div>)}
          </div>
          {sponsors && <div style={{ display: 'flex', marginTop: gap(8), fontSize: u(27), color: soft }}>{`${sponsors.label} : ${sponsors.names}`}</div>}

          <div style={{ display: 'flex', marginTop: gap(20), padding: `${u(12)}px ${u(40)}px ${u(14)}px`, borderRadius: u(40), background: badge, color: onBadge, fontWeight: 500, fontSize: u(38) }}>{longDate(date)}</div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: gap(24) }}>
            {shown.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(column), padding: `0 ${u(12)}px`, ...(i > 0 && { borderLeft: `${u(1.5)}px solid ${line}` }) }}>
                {kit.icon(m, tall ? 58 : 46)}
                <div style={{ marginTop: u(6), fontWeight: 600, fontSize: u(shown.length > 3 ? 23 : 27), lineHeight: 1.2, lineClamp: 2 }}>{m.name}</div>
                {kit.otherDay(m) && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(shown.length > 3 ? 20 : 24), color: title }}>{kit.otherDay(m)}</div>}
                {m.time && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(26), color: title }}>{readableTime(m.time)}</div>}
                {kit.ownPlace(m) && <div style={{ marginTop: u(3), fontSize: u(21), lineHeight: 1.25, lineClamp: 2 }}>{m.place}</div>}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(34), marginTop: gap(20) }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: u(4), alignItems: code ? 'flex-start' : 'center', textAlign: code ? 'left' : 'center', maxWidth: u(code ? 560 : 840) }}>
              <div style={{ fontWeight: 500, fontSize: u(place.length > 34 ? 30 : 36), lineHeight: 1.25, color: title }}>{atPlace(place)}</div>
              {main.landmark && <div style={{ fontSize: u(25), color: soft, lineClamp: 2 }}>{main.landmark}</div>}
            </div>
            {code && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: u(12), background: card, borderRadius: u(14), border: `${u(1.5)}px solid ${line}` }}>
                <svg width={u(tall ? 122 : 118)} height={u(tall ? 122 : 118)} viewBox={`0 0 ${code.size} ${code.size}`}><path d={qrPath(code)} fill={ink} /></svg>
                <div style={{ marginTop: u(6), fontWeight: 600, fontSize: u(16), color: ink }}>Itinéraire et réponse</div>
              </div>
            )}
          </div>
          {action && <div style={{ display: 'flex', marginTop: gap(18), padding: `${u(14)}px ${u(42)}px`, borderRadius: u(40), border: `${u(2.5)}px solid ${line}`, color: title, fontWeight: 500, fontSize: u(28) }}>{action}</div>}
        </div>
        <div style={{ position: 'absolute', bottom: u(20), left: 0, width, display: 'flex', justifyContent: 'center', fontSize: u(16), color: soft }}>fait avec xew</div>
      </div>
    ),
    { width, height, headers, fonts: kit.fonts },
  );
};
