import 'server-only';

import { ImageResponse } from 'next/og';
import { encode } from 'uqr';
import type { PublicEvent } from '@/lib/api';
import { longDate, readableTime } from '@/lib/dates';
import { siteUrl } from '@/lib/links';
import { atPlace } from '../shared/draw';
import { qrPath } from '../shared/qr';
import { COLORS, loadKit, spaced } from './kit';
import { lettersOf } from '../shared/letters';

const { green, cream, ink, soft, cedar, brass, line } = COLORS;

/** Le faire-part : les mariés sous l'arche de cèdre et de zellige, la date sur une plaque émaillée. */
export async function drawInvitation(event: PublicEvent, { width, height }: { width: number; height: number }, photo: string | undefined, headers: Record<string, string>, button?: string) {
  const kit = await loadKit(event, width, photo);
  const { u, script, shown, date, place, main, firstNames } = kit;
  const tall = height / width > 1.6;
  const code = event.site ? encode(siteUrl(event), { ecc: 'M', border: 0 }) : undefined;
  const action = button ?? (tall && code ? 'Itinéraire & confirmer ma présence' : undefined);
  // Deux prénoms courts tiennent sur une ligne ; deux longs passent l'un sous l'autre.
  const { widest, all, stacked } = lettersOf(firstNames, 'Allura');
  const size = stacked ? Math.min(tall ? 150 : 116, 840 / widest) : Math.min(tall ? 172 : 140, 820 / all);
  // La feuille à imprimer est moins haute : tout se resserre.
  const gap = (n: number) => u(tall ? n : n * 0.55);
  const column = Math.floor(900 / Math.max(shown.length, 2));

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', textAlign: 'center', fontFamily: 'Jost', fontWeight: 400, color: ink }}>
        {kit.wall(width, height)}

        <div style={{ display: 'flex', marginTop: gap(-24) }}>{kit.frame((tall ? 700 : 575) - (stacked ? (tall ? 215 : 130) : 0) + (kit.muslim ? 0 : 30))}</div>
        {kit.muslim && <div style={{ display: 'flex', marginTop: gap(-2) }}>{kit.bismillah(tall ? 220 : 170)}</div>}
        <div style={{ marginTop: gap(8), fontSize: u(27) }}>Avec la bénédiction de leurs familles</div>
        <div style={{ ...script, display: 'flex', flexDirection: stacked ? 'column' : 'row', alignItems: 'center', fontSize: u(size), lineHeight: stacked ? 1.02 : 1.2 }}>
          {firstNames[0]}
          {firstNames[1] && <div style={{ fontSize: u(size * 0.75), lineHeight: stacked ? 0.8 : 1.2, color: cedar, padding: `0 ${u(size * 0.18)}px` }}>&</div>}
          {firstNames[1]}
        </div>
        <div style={{ marginTop: gap(stacked ? 10 : 0), fontSize: u(29) }}>vous invitent à célébrer leur mariage</div>

        <div style={{ display: 'flex', marginTop: gap(26) }}>{kit.plate(longDate(date), tall ? 58 : 48)}</div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: gap(34) }}>
          {shown.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(column), padding: `0 ${u(12)}px`, ...(i > 0 && { borderLeft: `${u(1)}px solid ${line}` }) }}>
              {kit.icon(m, tall ? 62 : 50)}
              <div style={{ marginTop: u(8), fontWeight: 600, fontSize: u(shown.length > 3 ? 23 : 27), lineHeight: 1.2, color: green, lineClamp: 2 }}>{m.name}</div>
              {kit.otherDay(m) && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(shown.length > 3 ? 20 : 24), color: brass }}>{kit.otherDay(m)}</div>}
              {m.time && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(25), color: brass }}>{readableTime(m.time)}</div>}
              {kit.ownPlace(m) && <div style={{ marginTop: u(3), fontSize: u(21), lineHeight: 1.25, lineClamp: 2 }}>{m.place}</div>}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(36), marginTop: gap(30) }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: u(4), alignItems: code ? 'flex-start' : 'center', textAlign: code ? 'left' : 'center', maxWidth: u(code ? 520 : 820) }}>
            <div style={{ display: 'flex', fontFamily: 'El Messiri', fontSize: u(place.length > 34 ? 32 : 38), lineHeight: 1.25, color: green }}>{spaced(atPlace(place), u(place.length > 34 ? 9 : 11), code ? 'flex-start' : 'center')}</div>
            {main.landmark && <div style={{ fontSize: u(25), lineClamp: 2 }}>{main.landmark}</div>}
          </div>
          {code && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: u(12), background: cream, borderRadius: u(14) }}>
              <svg width={u(tall ? 146 : 126)} height={u(tall ? 146 : 126)} viewBox={`0 0 ${code.size} ${code.size}`}><path d={qrPath(code)} fill={green} /></svg>
              <div style={{ marginTop: u(6), fontWeight: 600, fontSize: u(16), color: ink }}>Itinéraire et réponse</div>
            </div>
          )}
        </div>
        {action && <div style={{ display: 'flex', marginTop: gap(24), padding: `${u(16)}px ${u(44)}px`, borderRadius: u(40), background: green, color: cream, fontWeight: 500, fontSize: u(28) }}>{action}</div>}
        <div style={{ position: 'absolute', bottom: u(52), left: 0, width, display: 'flex', justifyContent: 'center', fontSize: u(15), color: soft }}>fait avec xew</div>
      </div>
    ),
    { width, height, headers, fonts: kit.fonts },
  );
}
