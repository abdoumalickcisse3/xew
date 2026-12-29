import type { CSSProperties } from 'react';
import type { PublicEvent } from '@/lib/api';
import { calendarLink, longDate, readableTime, shortDate, weekday } from '@/lib/dates';
import { CopyAddress } from '../shared/CopyAddress';
import { Countdown } from '../shared/Countdown';
import { when } from '../shared/facts';
import { Gallery } from '../shared/Gallery';
import { GuestReplyForm } from '../shared/GuestReplyForm';
import { Finger } from '../shared/Guide';
import { lettersOf } from '../shared/letters';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { SealedReply } from '../shared/SealedReply';
import { About, Dress, Feast, type Look, Preparations, Shortcuts, Story, thanks } from '../shared/souvenirs/sections';
import { BIRTH_VERSES } from '../shared/verses';
import { Animations } from './Animations';
import { baptismFacts } from './facts';
import { ObjectDate } from './ObjectDate';
import { MARGIN, SCENE, type Theme } from './theme';
import '../shared/fonts.css';
import './fonts.css';
import './style.css';

const percent = (n: number, of: number) => `${(n / of) * 100}%`;

/** Le site d'un baptême. Le thème donne la scène filmée, les couleurs et les objets ; tout le reste vient de la fiche. */
export const siteOf = (theme: Theme) => function Baptism({ event, preview = false }: { event: PublicEvent; preview?: boolean }) {
  const { moments, main, date, place, religion, cover, gallery, location, maps, yango, lines, named, title, hosts, invite, sponsors, event: party } = baptismFacts(event);
  const IMG = `/templates/bapteme/${theme.id}`;
  const verse = religion === 'OTHER' ? null : BIRTH_VERSES[religion];
  const { phase } = event;

  const Title = ({ small, children }: { small: string; children: string }) => (
    <div className="rv title"><img src={`${IMG}/objet.webp`} alt="" loading="lazy" /><div className="caps">{small}</div><h2>{children}</h2></div>
  );
  const look: Look = { title: (small, text) => <Title small={small}>{text}</Title>, album: theme.album };
  const name = <>{lines.map((l, i) => <span key={i}>{l}{' '}</span>)}</>;
  const seal = <img className="seal" src={`${IMG}/reponse.webp`} alt="" loading="lazy" />;

  const style = {
    ...Object.fromEntries(Object.entries(theme.colors).map(([k, v]) => [`--${k.toLowerCase()}`, v])),
    '--script': `'${theme.font}'`, '--letters': lettersOf(lines, theme.font).widest, '--rows': lines.length, '--grow': theme.grow, '--room': `${(theme.zone.width / SCENE.width) * 100}cqw`, '--space': `${((theme.zone.bottom - theme.zone.top) / SCENE.height) * 100}cqh`,
    // Dans l'album et à la fin, la scène est coupée en 4 sur 5 autour de l'objet qui s'ouvre.
    '--end': percent(Math.min(1, Math.max(0, (theme.opening.y + MARGIN - SCENE.width * 0.625) / (SCENE.height - SCENE.width * 1.25))), 1),
    '--sv-closed': `url(${IMG}/ferme.webp)`, '--sv-open': `url(${IMG}/ouvert.webp)`,
  } as CSSProperties;

  return (
    <div className={`bapteme ${theme.id}`} style={style}>
      <noscript>
        <style>{'.bapteme .gift,.bapteme .reveal,.bapteme .press{display:none!important}.bapteme .rv,.bapteme .words{opacity:1!important;transform:none!important}.bapteme .hidden-date,.bapteme .after{visibility:visible!important;height:auto!important;opacity:1!important}.bapteme .unfold{grid-template-rows:1fr!important;visibility:visible!important}'}</style>
      </noscript>
      <Animations />
      <canvas className="wind" aria-hidden="true" />

      <main>
        <section className="hero" id="accueil">
          <div className="scene">
            <img src={`${IMG}/ouvert.webp`} alt="" fetchPriority="high" />
            <video muted playsInline preload="auto" tabIndex={-1} aria-hidden="true" poster={`${IMG}/ferme.webp`}>
              <source src={`${IMG}/ouverture.webm`} type="video/webm" />
              <source src={`${IMG}/ouverture.mp4`} type="video/mp4" />
            </video>
            {cover && theme.photo.shape === 'arch' && (
              <div className="framed" aria-hidden="true">
                <img src={cover} alt="" style={{ left: percent(theme.photo.left, SCENE.width), top: percent(theme.photo.top + MARGIN, SCENE.height), width: percent(theme.photo.width, SCENE.width), height: percent(theme.photo.height, SCENE.height) }} />
                <img className="flowers" src={`${IMG}/cadre.webp`} alt="" />
              </div>
            )}
            <button type="button" className="gift" aria-label={`Ouvrir l’invitation : ${invite} ${named ? title : ''}`.trim()}>
              <span className="card label">{hosts && <b>{hosts}</b>}<span>{hosts ? invite.replace(/ (à un|au) .*/, '') : 'Vous êtes invités'} à un baptême</span></span>
              <span className="spot" style={{ left: percent(theme.opening.x, SCENE.width), top: percent(theme.opening.y + MARGIN, SCENE.height) }}><Finger /></span>
              <span className="hint">{theme.opening.hint}</span>
            </button>
            <div className="words" style={{ top: percent(theme.zone.top + MARGIN, SCENE.height), height: percent(theme.zone.bottom - theme.zone.top, SCENE.height) }}>
              {phase === 'BEFORE' ? <p>{hosts && <b>{hosts}</b>} {invite}</p> : <p>{phase === 'DURING' ? 'C’est aujourd’hui !' : 'Merci d’avoir été là'}</p>}
              <h1 className={named ? 'script' : 'script soon'} tabIndex={-1}>{name}</h1>
              {phase === 'BEFORE'
                ? sponsors && <p className="sponsors">{sponsors.label} : <b>{sponsors.names}</b></p>
                : <p>{phase === 'DURING' ? 'Entrez dans la fête' : event.keepsMemories ? 'Une place vous attend dans l’album' : 'Sa famille vous remercie de tout cœur'}</p>}
              <a className="down" href={phase === 'BEFORE' ? '#date' : phase === 'DURING' ? '#maintenant' : event.keepsMemories ? '#album' : '#merci'} aria-label="Continuer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></a>
            </div>
          </div>
        </section>

        {cover && theme.photo.shape === 'medal' && <section className="portrait"><div className="ring rv"><img src={cover} alt={named ? title : 'Notre bébé'} /></div></section>}

        {phase !== 'BEFORE' ? <Feast event={event} look={look} preview={preview} /> : (
          <>
          {verse && (
            <section className="verse" id="verset">
              <div className="rv">
                {verse.arabic && <p className="ar" lang="ar">{verse.arabic}</p>}
                <p className="fr">« {verse.text} »</p>
                <div className="caps">{verse.source}</div>
              </div>
            </section>
          )}

          <Story event={event} look={look} />

          <section className="day" id="date">
            <Title small="Le grand jour">La date</Title>
            <ObjectDate image={`${IMG}/objet.webp`} hint={theme.date} date={longDate(date).replace(/^\S+\s/, '')}>
              <p className="script full">{weekday(date)}</p>
              <Countdown until={`${date}T${main.time ?? '00:00'}:00Z`} />
              <a className="line" href={calendarLink(party, date, main.time, place)} target="_blank" rel="noopener">Ajouter à mon agenda</a>
            </ObjectDate>
          </section>

          <section className="program" id="programme">
            <Title small="Le déroulé">Le programme</Title>
            <ol>
              {moments.map((m, i) => (
                <li className="card rv" key={i}>
                  <svg viewBox="0 0 48 48" aria-hidden="true"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} /></svg>
                  <div>
                    <h3>{m.name}</h3>
                    <p className="time">{[m.date ? `${weekday(m.date)} ${shortDate(m.date)}` : 'Date communiquée bientôt', m.time && readableTime(m.time)].filter(Boolean).join(' · ')}</p>
                    {m.place && <p>{m.place}</p>}
                    {m.landmark && <p className="soft">{m.landmark}</p>}
                    <About name={m.name} religion={religion} type={event.type} />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <Dress event={event} look={look} />

          {gallery.length > 0 && (
            <section className="album" id="photos">
              <Title small="Ses premiers jours">Nos photos</Title>
              <Gallery photos={gallery} title={party} />
            </section>
          )}

          <Preparations event={event} look={look} />

          <section className="venue" id="lieu">
            <Title small="Comment nous rejoindre">Le lieu</Title>
            <div className="card rv">
              <h3>{place}</h3>
              {main.landmark && <p className="soft">Repère : {main.landmark}</p>}
              <p className="time">{when(main)}</p>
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
          </section>

          <section className="reply" id="reponse">
            <Title small="Votre réponse">Serez-vous là ?</Title>
            {preview
              ? <>{seal}<p className="msg">Vos invités répondront ici, dès que l’invitation sera en ligne.</p></>
              : <SealedReply seal={seal} hint={theme.reply}><GuestReplyForm slug={event.slug} type={event.type} /></SealedReply>}
          </section>
          </>
        )}

        <section className="thanks" id="merci">
          <div className="rv">
            <p className="script honor">{thanks(event) ?? 'Vous nous ferez honneur'}</p>
            <p>Vos prières et votre présence sont le plus beau des cadeaux.</p>
            <p className="sign">{hosts || title}</p>
            <div className="caps">{shortDate(date)} · {place}</div>
          </div>
        </section>
      </main>

      {phase !== 'BEFORE' ? <Shortcuts event={event} /> : (
        <nav aria-label="Raccourcis">
          <a href="#programme">Programme</a>
          <a href="#lieu">Lieu</a>
          <a href="#reponse" className="yes">Je viens</a>
        </nav>
      )}
    </div>
  );
};
