import 'server-only';

import { ImageResponse } from 'next/og';
import { encode } from 'uqr';
import type { PublicEvent } from '@/lib/api';
import { dayNumber, monthName, readableTime, weekday } from '@/lib/dates';
import { siteUrl } from '@/lib/links';
import { atPlace, ornament } from '../shared/draw';
import { qrPath } from '../shared/qr';
import { COLORS, loadKit } from './kit';

const { gold, line, wine, deep, ink, soft } = COLORS;
/** La largeur du bois bordeaux autour du faire-part. */
const WOOD = 46;

/** Le faire-part entre ses deux portes ouvertes. Avec une photo, elle est dans l'arche ; sans photo, les initiales la remplacent. */
export async function drawInvitation(event: PublicEvent, { width, height }: { width: number; height: number }, photo: string | undefined, headers: Record<string, string>, button?: string) {
  const [kit, motif] = await Promise.all([loadKit(event, width), ornament('portes-bordeaux/motif.jpg')]);
  const { u, cinzel, script, shown, date, place, main, firstNames } = kit;
  const tall = height / width > 1.6;
  const code = event.site ? encode(siteUrl(event), { ecc: 'M', border: 0 }) : undefined;
  const action = button ?? (tall && code ? 'Itinéraire & confirmer ma présence' : undefined);
  const inner = { width: width - 2 * u(WOOD), height: height - 2 * u(WOOD) };
  // Deux prénoms courts tiennent sur une ligne ; deux longs passent l'un sous l'autre.
  const together = kit.lineSize(tall ? 146 : 124, 800);
  const stacked = Boolean(firstNames[1]) && together < 100;
  const size = stacked ? kit.nameSize(tall ? 124 : 96, 800) : together;
  // La feuille à imprimer est moins haute : tout se resserre.
  const gap = (n: number) => u(tall ? n : n * 0.6);
  const column = Math.floor(860 / Math.max(shown.length, 2));
  const [month, year] = monthName(date).split(' ');
  const side = { ...cinzel, display: 'flex', width: u(340), fontSize: u(26), color: ink };

  return new ImageResponse(
    (
      <div style={{ width, height, display: 'flex', padding: u(WOOD), position: 'relative', backgroundColor: deep, backgroundImage: `url(${motif})`, backgroundSize: `${u(92)}px ${u(92)}px`, fontFamily: 'Jost', fontWeight: 400, color: ink }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width, height, backgroundImage: `linear-gradient(115deg, ${deep}00, ${deep}66)` }} />
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...inner, border: `${u(3)}px solid ${gold}`, textAlign: 'center' }}>
          {kit.paper(inner.width - u(6), inner.height - u(6))}
          {kit.frame(inner.width - u(6), inner.height - u(6), 20, tall ? 250 : 200)}

          {kit.muslim && <div style={{ display: 'flex', marginBottom: gap(16) }}>{kit.bismillah(tall ? 290 : 220)}</div>}
          {kit.arch(tall ? 400 : 260, tall ? 500 : 310, photo)}
          <div style={{ marginTop: gap(24), marginBottom: gap(12), fontSize: u(25), color: soft }}>Avec la bénédiction de leurs familles</div>
          <div style={{ ...script, display: 'flex', flexDirection: stacked ? 'column' : 'row', alignItems: 'center', fontSize: u(size), lineHeight: stacked ? 1.1 : 1.25 }}>
            {firstNames[0]}
            {firstNames[1] && <div style={{ fontSize: u(size * 0.6), lineHeight: stacked ? 0.8 : 1.25, color: gold, padding: `0 ${u(size * 0.14)}px 0 ${u(size * 0.34)}px` }}>&</div>}
            {firstNames[1]}
          </div>
          <div style={{ fontSize: u(28), color: soft }}>ont la joie de vous inviter à leur mariage</div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: gap(34) }}>
            <div style={{ ...side, justifyContent: 'flex-end' }}>{weekday(date)}</div>
            <div style={{ display: 'flex', justifyContent: 'center', width: u(170), margin: `0 ${u(26)}px`, padding: `${u(4)}px 0`, borderLeft: `${u(2)}px solid ${gold}`, borderRight: `${u(2)}px solid ${gold}`, fontFamily: 'Cinzel', fontWeight: 600, fontSize: u(tall ? 104 : 90), lineHeight: 1, color: wine }}>{Number(dayNumber(date))}</div>
            <div style={side}>{`${month} ${year}`}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: gap(40) }}>
            {shown.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: u(column), padding: `0 ${u(12)}px`, ...(i > 0 && { borderLeft: `${u(1)}px solid ${line}` }) }}>
                {kit.icon(m, tall ? 78 : 66)}
                <div style={{ marginTop: u(10), fontWeight: 600, fontSize: u(shown.length > 3 ? 23 : 26), lineHeight: 1.2, lineClamp: 2 }}>{m.name}</div>
                {kit.otherDay(m) && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(shown.length > 3 ? 20 : 24), color: wine }}>{kit.otherDay(m)}</div>}
                {m.time && <div style={{ marginTop: u(3), fontWeight: 500, fontSize: u(24), color: wine }}>{readableTime(m.time)}</div>}
                {kit.ownPlace(m) && <div style={{ marginTop: u(3), fontSize: u(21), lineHeight: 1.25, color: soft, lineClamp: 2 }}>{m.place}</div>}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(36), marginTop: gap(38) }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: u(4), alignItems: code ? 'flex-start' : 'center', textAlign: code ? 'left' : 'center', maxWidth: u(code ? 460 : 780) }}>
              <div style={{ ...cinzel, fontSize: u(place.length > 34 ? 26 : 32), lineHeight: 1.25, letterSpacing: u(2.4), color: wine, lineClamp: 3 }}>{atPlace(place)}</div>
              {main.landmark && <div style={{ fontSize: u(24), color: soft, lineClamp: 2 }}>{main.landmark}</div>}
            </div>
            {code && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: u(12), background: '#fff', border: `${u(2)}px solid ${gold}` }}>
                <svg width={u(tall ? 150 : 130)} height={u(tall ? 150 : 130)} viewBox={`0 0 ${code.size} ${code.size}`}><path d={qrPath(code)} fill="#2a0812" /></svg>
                <div style={{ marginTop: u(6), fontWeight: 600, fontSize: u(15), color: deep }}>Itinéraire et réponse</div>
              </div>
            )}
          </div>
          {action && <div style={{ display: 'flex', marginTop: gap(26), padding: `${u(17)}px ${u(44)}px`, borderRadius: u(99), background: wine, color: '#f7e8cf', fontWeight: 500, fontSize: u(28) }}>{action}</div>}
          <div style={{ position: 'absolute', bottom: u(44), left: 0, width: inner.width - u(6), display: 'flex', justifyContent: 'center', fontSize: u(15), color: soft }}>fait avec xew</div>
        </div>
      </div>
    ),
    { width, height, headers, fonts: kit.fonts },
  );
}
