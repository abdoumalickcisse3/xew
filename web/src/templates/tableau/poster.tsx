import 'server-only';

import { ImageResponse } from 'next/og';
import { encode } from 'uqr';
import type { PublicEvent } from '@/lib/api';
import { longDate, readableTime } from '@/lib/dates';
import { siteUrl } from '@/lib/links';
import { atPlace } from '../shared/draw';
import { qrPath } from '../shared/qr';
import { loadKit } from './kit';
import type { Theme } from './theme';

/** L'affiche : la scène du modèle avec le faire-part écrit dedans, et le programme sur le papier dessous. */
export const posterOf = (theme: Theme) => async function drawInvitation(event: PublicEvent, { width, height }: { width: number; height: number }, photo: string | undefined, headers: Record<string, string>, button?: string) {
  const tall = height / width > 1.6;
  const { lift, zone = theme.zone, head, medal, photoHeight } = tall ? theme.tall : theme.print;
  const kit = await loadKit(event, theme, width, photo, { picture: theme.poster, photoHeight });
  const { u, shown, date, place, main } = kit;
  const { back, text, soft, title, line, card, ink } = kit.paper;
  const code = event.site ? encode(siteUrl(event), { ecc: 'M', border: 0 }) : undefined;
  const action = button ?? (tall && code ? 'Itinéraire & confirmer ma présence' : undefined);
  const column = Math.floor(960 / Math.max(shown.length, 2));

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', position: 'relative', overflow: 'hidden', textAlign: 'center', fontFamily: 'Jost', fontWeight: 400, color: text, background: back }}>
        {kit.scene(lift)}
        <div style={{ position: 'absolute', left: 0, bottom: 0, width, height: u(tall ? 640 : 540), background: `linear-gradient(${back}00, ${back} ${tall ? 30 : 26}%)` }} />
        {kit.medal(lift, medal)}
        {kit.words(zone, lift, <div style={{ display: 'flex', fontWeight: 500, fontSize: u(35) }}>{longDate(date)}</div>, { head })}

        <div style={{ position: 'absolute', left: 0, bottom: u(48), width, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {shown.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(column), padding: `0 ${u(12)}px`, ...(i > 0 && { borderLeft: `${u(1.5)}px solid ${line}` }) }}>
                {kit.icon(m, 50)}
                <div style={{ marginTop: u(4), fontWeight: 600, fontSize: u(shown.length > 3 ? 23 : 27), lineHeight: 1.2, lineClamp: 2 }}>{m.name}</div>
                {kit.otherDay(m) && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(shown.length > 3 ? 20 : 24), color: title }}>{kit.otherDay(m)}</div>}
                {m.time && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(26), color: title }}>{readableTime(m.time)}</div>}
                {kit.ownPlace(m) && <div style={{ marginTop: u(3), fontSize: u(21), lineHeight: 1.25, lineClamp: 2 }}>{m.place}</div>}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(34), marginTop: u(20) }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: u(4), alignItems: code ? 'flex-start' : 'center', textAlign: code ? 'left' : 'center', maxWidth: u(code ? 600 : 840) }}>
              <div style={{ fontWeight: 500, fontSize: u(place.length > 34 ? 30 : 36), lineHeight: 1.25, color: title }}>{atPlace(place)}</div>
              {main.landmark && <div style={{ fontSize: u(25), color: soft, lineClamp: 2 }}>{main.landmark}</div>}
            </div>
            {code && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: u(11), background: card, borderRadius: u(14), border: `${u(1.5)}px solid ${line}` }}>
                <svg width={u(112)} height={u(112)} viewBox={`0 0 ${code.size} ${code.size}`}><path d={qrPath(code)} fill={ink} /></svg>
                <div style={{ marginTop: u(5), fontWeight: 600, fontSize: u(16), color: ink }}>Itinéraire et réponse</div>
              </div>
            )}
          </div>
          {action && <div style={{ display: 'flex', marginTop: u(16), padding: `${u(13)}px ${u(42)}px`, borderRadius: u(40), background: kit.paper.key, color: kit.paper.onKey, fontWeight: 500, fontSize: u(28) }}>{action}</div>}
        </div>
        <div style={{ position: 'absolute', bottom: u(16), left: 0, width, display: 'flex', justifyContent: 'center', fontSize: u(16), color: soft }}>fait avec xew</div>
      </div>
    ),
    { width, height, headers, fonts: kit.fonts },
  );
};
