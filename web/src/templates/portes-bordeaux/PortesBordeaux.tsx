import type { CSSProperties } from 'react';
import type { PublicEvent } from '@/lib/api';
import { calendarLink, dayNumber, longDate, monthName, readableTime, shortDate, weekday } from '@/lib/dates';
import { CopyAddress } from '../shared/CopyAddress';
import { Countdown } from '../shared/Countdown';
import { invitationFacts, when } from '../shared/facts';
import { Gallery } from '../shared/Gallery';
import { GuestReplyForm } from '../shared/GuestReplyForm';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { ScratchDate } from '../shared/ScratchDate';
import { About, Dress, Feast, type Look, Preparations, Shortcuts, Story, thanks, welcome } from '../shared/souvenirs/sections';
import { VERSES } from '../shared/verses';
import { Animations } from './Animations';
import '../shared/fonts.css';
import './style.css';

const IMG = '/templates/portes-bordeaux';
const ORNAMENTS = '/templates/ivoire-et-or';

const Handle = ({ side }: { side: 'left' | 'right' }) => (
  <svg className="handle" viewBox="0 0 92 230" aria-hidden="true">
    <defs>
      <linearGradient id={`metal-${side}`} x1="0" x2="1"><stop offset="0" stopColor="#7a4e15" /><stop offset=".35" stopColor="#ffe6a4" /><stop offset=".6" stopColor="#c8913a" /><stop offset="1" stopColor="#6b430f" /></linearGradient>
    </defs>
    <g fill={`url(#metal-${side})`} stroke="#7a4e15">
      <path stroke="none" d="M46 0c16 10 26 22 26 40S62 74 46 80C30 74 20 58 20 40S30 10 46 0z" />
      <circle cx="46" cy="44" r="14" />
      <path fillRule="evenodd" d="M46 58c30 0 42 34 42 76s-14 82-42 82S4 176 4 134s12-76 42-76zm0 15C27 73 19 100 19 134s8 67 27 67 27-33 27-67-8-61-27-61z" />
      <circle cx="46" cy="208" r="12" />
    </g>
  </svg>
);

const Corners = ({ only }: { only?: 'top' | 'bottom' }) => (
  <>
    {(['tl', 'tr', 'bl', 'br'] as const).filter((c) => !only || c.startsWith(only[0]!)).map((c) => <img key={c} className={`corner ${c}`} src={`${IMG}/corner.webp`} alt="" />)}
  </>
);

/** L'arche dorée à festons, comme les portes d'une mosquée. */
const MIHRAB = 'M120 1790V640q0-70 60-92 10-120 120-140 34-100 130-112 60-62 110-96 50 34 110 96 96 12 130 112 110 20 120 140 60 22 60 92V1790Z';

const LOOK: Look = { title: (small, text) => <div className="rv"><div className="caps">{small}</div><h2>{text}</h2></div>, album: 'book', plain: 'paper', strong: 'carved' };

/** Modèle « Portes bordeaux » : deux portes sculptées qui s'ouvrent sur les mariés. Tout vient de la fiche. */
export function PortesBordeaux({ event, preview = false }: { event: PublicEvent; preview?: boolean }) {
  const { moments, main, date, place, firstNames, title, religion, cover, gallery, location, maps, yango } = invitationFacts(event);
  const party = welcome(event);
  const verse = religion === 'OTHER' ? null : VERSES[religion];
  const initials = firstNames.map((n) => n[0]);
  const longest = Math.max(...firstNames.map((n) => n.length));
  const last = gallery.at(-1) ?? cover;

  return (
    <div className="portes" style={{ '--letters': longest } as CSSProperties}>
      <noscript>
        <style>{'.portes .doors,.portes .scratch canvas,.portes .tile:before,.portes .reveal{display:none!important}.portes .rv{opacity:1!important;transform:none!important}'}</style>
      </noscript>
      <Animations />
      <button type="button" className="doors" aria-label={`Ouvrir l’invitation de ${title}`}>
        <span className="light" />
        <span className="leaf left"><Handle side="left" /><span className="shade" /></span>
        <span className="leaf right"><Handle side="right" /><span className="shade" /></span>
        <span className="plate">
          <span className="script">{initials[0]}{initials[1] && <><i>&amp;</i>{initials[1]}</>}</span>
          <span className="caps">Touchez pour ouvrir</span>
        </span>
      </button>
      <canvas className="petals" aria-hidden="true" />

      <main>
        <section className="hero paper" id="accueil">
          <div className="frame" aria-hidden="true" />
          <Corners />
          <div className="inside">
            {religion === 'MUSLIM' && <img className="bism" src={`${ORNAMENTS}/bism.png`} alt="Bismillah" />}
            <div className="arch">{cover ? <img src={cover} alt={title} /> : <span className="script monogram">{initials[0]}{initials[1] && <><i>&amp;</i>{initials[1]}</>}</span>}</div>
            <p className="families">{party?.families ?? 'Avec la bénédiction de leurs familles'}</p>
            <h1 className="script names">{firstNames[0]}{firstNames[1] && <> <i>&amp;</i> {firstNames[1]}</>}</h1>
            <p className="invite">{party?.invite ?? 'ont la joie de vous inviter à leur mariage'}</p>
          </div>
          <a className="down" href={party?.next ?? '#date'} aria-label="Continuer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></a>
        </section>

        {event.phase !== 'BEFORE' ? <Feast event={event} look={LOOK} preview={preview} /> : (
          <>
          {verse && (
            <section className="verse carved" id="verset">
              <div className="rv">
                {verse.arabic && <p className="ar" lang="ar">{verse.arabic}</p>}
                <p className="fr">« {verse.text} »</p>
                <div className="caps">{verse.source}</div>
              </div>
            </section>
          )}

          <Story event={event} look={LOOK} />

          <section className="day paper" id="date">
            <svg className="mihrab" viewBox="112 190 856 1610" preserveAspectRatio="none" aria-hidden="true"><path d={MIHRAB} pathLength="1" vectorEffect="non-scaling-stroke" /></svg>
            <div className="rv">
              <div className="caps">Le grand jour</div>
              <h2>Notre date</h2>
              <ScratchDate day={String(Number(dayNumber(date)))} month={monthName(date).split(' ')[0]!} year={date.slice(0, 4)}>
                <p className="script full">{longDate(date)}</p>
                <Countdown until={`${date}T${main.time ?? '00:00'}:00Z`} />
                <a className="line" href={calendarLink(`Mariage de ${title}`, date, main.time, place)} target="_blank" rel="noopener">Ajouter à mon agenda</a>
              </ScratchDate>
            </div>
          </section>

          <section className="program carved" id="programme">
            <div className="rv"><div className="caps">{moments.length > 1 ? 'Nos moments' : 'Notre moment'}</div><h2>Le programme</h2></div>
            <ol>
              {moments.map((m, i) => (
                <li className="rv" key={i}>
                  <span className="medal"><svg viewBox="0 0 48 48" aria-hidden="true"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} /></svg></span>
                  <h3 className="script">{m.name}</h3>
                  <div className="caps">{m.date ? `${weekday(m.date)} ${shortDate(m.date)}` : 'Date communiquée bientôt'}</div>
                  {m.time && <div className="time">{readableTime(m.time)}</div>}
                  {m.place && <p>{m.place}</p>}
                  {m.landmark && <p className="soft">{m.landmark}</p>}
                  <About name={m.name} religion={religion} />
                </li>
              ))}
            </ol>
          </section>

          <Dress event={event} look={LOOK} />

          {gallery.length > 0 && (
            <section className="album paper" id="photos">
              <div className="rv"><div className="caps">Avant le grand jour</div><h2>Nos souvenirs</h2></div>
              <Gallery photos={gallery} title={title} />
            </section>
          )}

          <Preparations event={event} look={LOOK} />

          <section className="venue paper" id="lieu">
            <div className="rv">
              <div className="caps">Comment nous rejoindre</div>
              <h2>Le lieu</h2>
              <div className="card">
                <h3>{place}</h3>
                {main.landmark && <p className="soft">Repère : {main.landmark}</p>}
                <p className="caps">{when(main)}</p>
                {location && maps && yango && (
                  <>
                    <div className="map"><iframe loading="lazy" title="Carte du lieu" src={`https://maps.google.com/maps?q=${location.lat},${location.lon}&z=16&output=embed`} /></div>
                    <div className="ways">
                      <a href={maps} target="_blank" rel="noopener">Google Maps</a>
                      <a href={yango} target="_blank" rel="noopener">Yango</a>
                    </div>
                  </>
                )}
                <CopyAddress address={[place, main.landmark, maps].filter(Boolean).join(' · ')} />
              </div>
            </div>
          </section>

          <section className="reply paper" id="reponse">
            <Corners only="bottom" />
            <div className="rv">
              <div className="caps">Votre réponse</div>
              <h2>Serez-vous là ?</h2>
              {preview ? <p className="msg">Vos invités répondront ici, dès que l’invitation sera en ligne.</p> : <GuestReplyForm slug={event.slug} />}
            </div>
          </section>
          </>
        )}

        <section className="thanks carved" id="merci">
          <div className="rv">
            {last && <div className="arch"><img src={last} alt="" loading="lazy" /></div>}
            <h2>{thanks(event) ?? 'Vous nous ferez honneur'}</h2>
            <p>Votre présence à nos côtés est le plus beau des cadeaux.</p>
            <div className="script sign">{title}</div>
            <div className="caps">{shortDate(date)} · {place}</div>
          </div>
        </section>
      </main>

      {event.phase !== 'BEFORE' ? <Shortcuts event={event} /> : (
        <nav aria-label="Raccourcis">
          <a href="#programme">Programme</a>
          <a href="#lieu">Lieu</a>
          <a href="#reponse" className="yes">Je viens</a>
        </nav>
      )}
    </div>
  );
}
