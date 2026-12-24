import 'server-only';

import { ImageResponse } from 'next/og';
import { encode } from 'uqr';
import type { PublicEvent } from '@/lib/api';
import { dayNumber, monthName, readableTime, weekday } from '@/lib/dates';
import { siteUrl } from '@/lib/links';
import { atPlace } from '../shared/draw';
import { qrPath } from '../shared/qr';
import { COLORS, loadKit } from './kit';

const { shine, line, brown, ink, soft, slip } = COLORS;

/** Le faire-part de papier. Avec une photo, les mariés sont derrière la dentelle ; sans photo, c'est le jardin aux baobabs. */
export async function drawInvitation(event: PublicEvent, { width, height }: { width: number; height: number }, photo: string | undefined, headers: Record<string, string>, button?: string) {
  const kit = await loadKit(event, width);
  const { u, caps, script, shown, date, place, main, firstNames } = kit;
  const tall = height / width > 1.6;
  const code = event.site ? encode(siteUrl(event), { ecc: 'M', border: 0 }) : undefined;
  const action = button ?? (tall && code ? 'Itinéraire & confirmer ma présence' : undefined);
  // Deux prénoms courts tiennent sur une ligne ; deux longs passent l'un sous l'autre.
  const together = kit.lineSize(tall ? 150 : 128, 840);
  const stacked = Boolean(firstNames[1]) && together < 104;
  const size = stacked ? kit.nameSize(tall ? 128 : 100, 860) : together;
  // La feuille à imprimer est moins haute : tout se resserre.
  const gap = (n: number) => u(tall ? n : n * 0.6);
  const column = Math.floor(900 / Math.max(shown.length, 2));
  const [month, year] = monthName(date).split(' ');
  const side = { ...caps, display: 'flex', width: u(340), fontSize: u(29), color: ink };
  const edge = (inset: number, w: number, color: string) => <div style={{ position: 'absolute', top: u(inset), left: u(inset), right: u(inset), bottom: u(inset), border: `${u(w)}px solid ${color}` }} />;

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', textAlign: 'center', fontFamily: 'Jost', fontWeight: 400, color: ink }}>
        {kit.paper(width, height)}
        {edge(26, 2, shine)}{edge(36, 1, line)}

        {kit.muslim && <div style={{ display: 'flex', marginBottom: gap(8) }}>{kit.bismillah(tall ? 230 : 180)}</div>}
        {kit.arch((tall ? 690 : 480) - (stacked ? 125 : 0) + (kit.muslim ? 0 : 60), photo)}
        <div style={{ marginTop: gap(10), fontSize: u(26), color: soft }}>Avec la bénédiction de leurs familles</div>
        <div style={{ ...script, display: 'flex', flexDirection: stacked ? 'column' : 'row', alignItems: 'center', fontSize: u(size), lineHeight: stacked ? 1.06 : 1.2 }}>
          {firstNames[0]}
          {firstNames[1] && <div style={{ fontSize: u(size * 0.6), lineHeight: stacked ? 0.8 : 1.2, color: shine, padding: `0 ${u(size * 0.18)}px 0 ${u(size * 0.3)}px` }}>&</div>}
          {firstNames[1]}
        </div>
        <div style={{ marginTop: gap(stacked ? 14 : 0), fontSize: u(28), color: soft }}>vous invitent à célébrer leur mariage</div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: gap(28) }}>
          <div style={{ ...side, justifyContent: 'flex-end' }}>{weekday(date)}</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: u(150), height: u(tall ? 128 : 112), margin: `0 ${u(28)}px`, background: slip, border: `${u(2)}px solid ${shine}`, borderRadius: u(10), fontFamily: 'Marcellus', fontSize: u(tall ? 92 : 82), lineHeight: 1, color: brown }}>{Number(dayNumber(date))}</div>
          <div style={side}>{`${month} ${year}`}</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: gap(32) }}>
          {shown.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(column), padding: `0 ${u(12)}px`, ...(i > 0 && { borderLeft: `${u(1)}px solid ${line}` }) }}>
              {kit.icon(m, tall ? 78 : 66)}
              <div style={{ marginTop: u(8), fontWeight: 600, fontSize: u(shown.length > 3 ? 23 : 26), lineHeight: 1.2, lineClamp: 2 }}>{m.name}</div>
              {kit.otherDay(m) && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(shown.length > 3 ? 20 : 24), color: brown }}>{kit.otherDay(m)}</div>}
              {m.time && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(24), color: brown }}>{readableTime(m.time)}</div>}
              {kit.ownPlace(m) && <div style={{ marginTop: u(3), fontSize: u(21), lineHeight: 1.25, color: soft, lineClamp: 2 }}>{m.place}</div>}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(36), marginTop: gap(30) }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: u(4), alignItems: code ? 'flex-start' : 'center', textAlign: code ? 'left' : 'center', maxWidth: u(code ? 520 : 820) }}>
            <div style={{ ...caps, fontSize: u(place.length > 34 ? 28 : 34), lineHeight: 1.25, letterSpacing: u(2), color: brown, lineClamp: 3 }}>{atPlace(place)}</div>
            {main.landmark && <div style={{ fontSize: u(25), color: soft, lineClamp: 2 }}>{main.landmark}</div>}
          </div>
          {code && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: u(12), background: '#fff', border: `${u(2)}px solid ${line}`, borderRadius: u(8) }}>
              <svg width={u(tall ? 150 : 130)} height={u(tall ? 150 : 130)} viewBox={`0 0 ${code.size} ${code.size}`}><path d={qrPath(code)} fill="#2e1d07" /></svg>
              <div style={{ marginTop: u(6), fontWeight: 600, fontSize: u(16), color: brown }}>Itinéraire et réponse</div>
            </div>
          )}
        </div>
        {action && <div style={{ display: 'flex', marginTop: gap(24), padding: `${u(17)}px ${u(44)}px`, borderRadius: u(8), background: brown, color: '#fff6e0', fontWeight: 500, fontSize: u(28) }}>{action}</div>}
        <div style={{ position: 'absolute', bottom: u(46), left: 0, width, display: 'flex', justifyContent: 'center', fontSize: u(15), color: soft }}>fait avec xew</div>
      </div>
    ),
    { width, height, headers, fonts: kit.fonts },
  );
}
