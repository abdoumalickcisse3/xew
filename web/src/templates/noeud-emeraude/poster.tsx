import 'server-only';

import { ImageResponse } from 'next/og';
import { encode } from 'uqr';
import type { PublicEvent } from '@/lib/api';
import { longDate, readableTime } from '@/lib/dates';
import { siteUrl } from '@/lib/links';
import { atPlace } from '../shared/draw';
import { qrPath } from '../shared/qr';
import { COLORS, loadKit } from './kit';

const { gold, shine, pale, ivory, ink, bronze } = COLORS;

/** Le faire-part de soie verte : les mariés dans leur cadre d'or, la date sur le ruban. */
export async function drawInvitation(event: PublicEvent, { width, height }: { width: number; height: number }, photo: string | undefined, headers: Record<string, string>, button?: string) {
  const kit = await loadKit(event, width, photo);
  const { u, caps, script, shown, date, place, main, firstNames } = kit;
  const tall = height / width > 1.6;
  const code = event.site ? encode(siteUrl(event), { ecc: 'M', border: 0 }) : undefined;
  const action = button ?? (tall && code ? 'Itinéraire & confirmer ma présence' : undefined);
  // Deux prénoms courts tiennent sur une ligne ; deux longs passent l'un sous l'autre.
  const together = kit.lineSize(tall ? 158 : 130, 880);
  const stacked = Boolean(firstNames[1]) && together < 104;
  const size = stacked ? kit.nameSize(tall ? 122 : 96, 880) : together;
  // La feuille à imprimer est moins haute : tout se resserre.
  const gap = (n: number) => u(tall ? n : n * 0.55);
  const column = Math.floor(900 / Math.max(shown.length, 2));
  const edge = (inset: number, w: number) => <div style={{ position: 'absolute', top: u(inset), left: u(inset), right: u(inset), bottom: u(inset), border: `${u(w)}px solid ${gold}` }} />;

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', textAlign: 'center', fontFamily: 'Jost', fontWeight: 400, color: pale }}>
        {kit.silk(width, height)}
        {edge(26, 3)}{edge(37, 1)}

        <div style={{ display: 'flex', marginTop: gap(-20) }}>{kit.frame((tall ? 740 : 575) - (stacked ? 110 : 0) + (kit.muslim ? 0 : 30))}</div>
        {kit.muslim && <div style={{ display: 'flex', marginTop: gap(-30) }}>{kit.bismillah(tall ? 220 : 170)}</div>}
        <div style={{ marginTop: gap(8), fontSize: u(27) }}>Avec la bénédiction de leurs familles</div>
        <div style={{ ...script, display: 'flex', flexDirection: stacked ? 'column' : 'row', alignItems: 'center', fontSize: u(size), lineHeight: stacked ? 1.02 : 1.2 }}>
          {firstNames[0]}
          {firstNames[1] && <div style={{ fontSize: u(size * 0.7), lineHeight: stacked ? 0.8 : 1.2, color: gold, padding: `0 ${u(size * 0.18)}px` }}>&</div>}
          {firstNames[1]}
        </div>
        <div style={{ marginTop: gap(stacked ? 10 : 0), fontSize: u(29) }}>vous invitent à célébrer leur mariage</div>

        <div style={{ display: 'flex', marginTop: gap(16) }}>{kit.ribbon(tall ? 190 : 150, longDate(date), tall ? 62 : 54)}</div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: gap(20) }}>
          {shown.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(column), padding: `0 ${u(12)}px`, ...(i > 0 && { borderLeft: `${u(1)}px solid ${gold}` }) }}>
              {kit.icon(m, tall ? 62 : 50)}
              <div style={{ marginTop: u(8), fontWeight: 600, fontSize: u(shown.length > 3 ? 23 : 27), lineHeight: 1.2, color: ivory, lineClamp: 2 }}>{m.name}</div>
              {kit.otherDay(m) && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(shown.length > 3 ? 20 : 24), color: shine }}>{kit.otherDay(m)}</div>}
              {m.time && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(25), color: shine }}>{readableTime(m.time)}</div>}
              {kit.ownPlace(m) && <div style={{ marginTop: u(3), fontSize: u(21), lineHeight: 1.25, lineClamp: 2 }}>{m.place}</div>}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(36), marginTop: gap(30) }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: u(4), alignItems: code ? 'flex-start' : 'center', textAlign: code ? 'left' : 'center', maxWidth: u(code ? 520 : 820) }}>
            <div style={{ ...caps, fontSize: u(place.length > 34 ? 30 : 36), lineHeight: 1.25, letterSpacing: u(2), color: shine, lineClamp: 3 }}>{atPlace(place)}</div>
            {main.landmark && <div style={{ fontSize: u(25), lineClamp: 2 }}>{main.landmark}</div>}
          </div>
          {code && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: u(12), background: ivory, borderRadius: u(6) }}>
              <svg width={u(tall ? 146 : 126)} height={u(tall ? 146 : 126)} viewBox={`0 0 ${code.size} ${code.size}`}><path d={qrPath(code)} fill={ink} /></svg>
              <div style={{ marginTop: u(6), fontWeight: 600, fontSize: u(16), color: bronze }}>Itinéraire et réponse</div>
            </div>
          )}
        </div>
        {action && <div style={{ display: 'flex', marginTop: gap(24), padding: `${u(16)}px ${u(44)}px`, borderRadius: u(6), background: ivory, color: ink, fontWeight: 500, fontSize: u(28) }}>{action}</div>}
        <div style={{ position: 'absolute', bottom: u(44), left: 0, width, display: 'flex', justifyContent: 'center', fontSize: u(15) }}>fait avec xew</div>
      </div>
    ),
    { width, height, headers, fonts: kit.fonts },
  );
}
