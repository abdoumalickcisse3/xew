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
import { goodToKnow } from '../anniversaire/facts';
import { headlineFit, nameFit, siteFacts, written } from './facts';
import { ObjectDate } from './ObjectDate';
import { MARGIN, SCENE, type Theme } from './theme';
import '../shared/fonts.css';
import './fonts.css';
import './style.css';

const percent = (n: number, of: number) => `${(n / of) * 100}%`;

/** Le site d'un baptême ou d'un anniversaire. Le thème donne la scène filmée, les couleurs et les objets ; tout le reste vient de la fiche. */
export const siteOf = (theme: Theme) => function Site({ event, preview = false }: { event: PublicEvent; preview?: boolean }) {
  const { moments, main, date, place, religion, cover, gallery, location, maps, yango, lines: told, named, title, hosts, invite, note, number, headline, ...words } = siteFacts(event);
  const IMG = `/templates/${theme.id}`;
  const lines = written(told, theme);
  const know = goodToKnow(event);
  // Une grande personne et un enfant n'ont pas de verset : il parle d'une naissance.
  const verse = religion === 'OTHER' || event.type !== 'BAPTISM' ? null : BIRTH_VERSES[religion];
  const { phase } = event;

  const Title = ({ small, children }: { small: string; children: string }) => (
    <div className="rv title"><img src={`${IMG}/objet.webp`} alt="" loading="lazy" /><div className="caps">{small}</div><h2>{children}</h2></div>
  );
  const look: Look = { title: (small, text) => <Title small={small}>{text}</Title>, album: theme.album };
  const name = <>{lines.map((l, i) => <span key={i}>{l}{' '}</span>)}</>;
  const seal = <img className="seal" src={`${IMG}/reponse.webp`} alt="" loading="lazy" />;

  /** Une taille prise sur l'image, qui grandit et rétrécit avec elle. */
  const scaled = (n: number) => `${((n / SCENE.width) * 100).toFixed(2)}cqw`;
  const { zone, head } = theme, space = zone.bottom - zone.top;
  const spot = (z: typeof zone) => ({ top: percent(z.top + MARGIN, SCENE.height), height: percent(z.bottom - z.top, SCENE.height), left: percent((SCENE.width - z.width) / 2, SCENE.width), width: percent(z.width, SCENE.width) });
  const above = phase === 'BEFORE' ? (hosts || invite) && <p>{hosts && <b>{hosts}</b>} {invite}</p> : <p>{phase === 'DURING' ? 'C’est aujourd’hui !' : 'Merci d’avoir été là'}</p>;
  const below = phase === 'BEFORE'
    ? note && <p className="note">{note.label ? <>{note.label} : <b>{note.text}</b></> : note.text}</p>
    : <p>{phase === 'DURING' ? 'Entrez dans la fête' : event.keepsMemories ? 'Une place vous attend dans l’album' : words.thanks}</p>;
  const down = <a className="down" href={phase === 'BEFORE' ? '#date' : phase === 'DURING' ? '#maintenant' : event.keepsMemories ? '#album' : '#merci'} aria-label="Continuer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></a>;

  const style = {
    ...Object.fromEntries(Object.entries(theme.colors).map(([k, v]) => [`--${k.toLowerCase()}`, v])),
    '--script': `'${theme.font}'`, '--letters': lettersOf(lines, theme.font).widest, '--rows': lines.length, '--grow': theme.grow, '--room': `${(zone.width / SCENE.width) * 100}cqw`, '--space': `${(space / SCENE.height) * 100}cqh`,
    // Dans l'album et à la fin, la scène est coupée en 4 sur 5 autour de l'objet qui s'ouvre.
    '--end': percent(Math.min(1, Math.max(0, (theme.opening.y + MARGIN - SCENE.width * 0.625) / (SCENE.height - SCENE.width * 1.25))), 1),
    '--sv-closed': `url(${IMG}/ferme.webp)`, '--sv-open': `url(${IMG}/ouvert.webp)`,
  } as CSSProperties;

  return (
    <div className={['tableau', theme.layout, theme.night && 'night'].filter(Boolean).join(' ')} style={style}>
      <noscript>
        <style>{'.tableau .gift,.tableau .reveal,.tableau .press{display:none!important}.tableau .rv,.tableau .words{opacity:1!important;transform:none!important}.tableau .hidden-date,.tableau .after{visibility:visible!important;height:auto!important;opacity:1!important}.tableau .unfold{grid-template-rows:1fr!important;visibility:visible!important}'}</style>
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
              <div className={theme.photo.gray ? 'framed gray' : 'framed'} aria-hidden="true">
                <img src={cover} alt="" style={{ left: percent(theme.photo.left, SCENE.width), top: percent(theme.photo.top + MARGIN, SCENE.height), width: percent(theme.photo.width, SCENE.width), height: percent(theme.photo.height, SCENE.height) }} />
                <img className="flowers" src={`${IMG}/cadre.webp`} alt="" />
              </div>
            )}
            <button type="button" className="gift" aria-label={`Ouvrir l’invitation : ${words.spoken}`}>
              <span className="card label">{hosts && <b>{hosts}</b>}<span>{words.card}</span></span>
              <span className="spot" style={{ left: percent(theme.opening.x, SCENE.width), top: percent(theme.opening.y + MARGIN, SCENE.height) }}><Finger /></span>
              <span className="hint">{theme.opening.hint}</span>
            </button>
            {theme.layout === 'paper' ? (
              <>
                <div className="words" style={spot(zone)}>
                  <p className="masthead">Le Grand Jour</p>
                  <p className="dated">{longDate(date)}</p>
                  <h1 className="script" tabIndex={-1} style={{ fontSize: scaled(headlineFit(headline, theme, { width: zone.width, height: space - 232 }, 128)) }}>{headline}</h1>
                  {phase === 'BEFORE' ? <p>{words.spoken}</p> : above}
                </div>
                {head && <div className="words" style={spot(head)}>{phase !== 'BEFORE' && below}{down}</div>}
              </>
            ) : theme.layout === 'shirt' ? (
              <>
                {head && <div className="words" style={spot(head)}>{above}</div>}
                <div className="words" style={spot(zone)}>
                  <h1 className="script" tabIndex={-1} aria-label={title} style={{ fontSize: scaled(nameFit(lines, theme, { width: zone.width, height: space * (number === undefined ? 0.4 : lines.length > 1 ? 0.3 : 0.18) }, 190)) }}>{name}</h1>
                  {number !== undefined && <p className="script number" style={{ fontSize: scaled(Math.min(space * 0.52, zone.width / (0.7 * String(number).length))) }}>{number}</p>}
                  {below}
                  {down}
                </div>
              </>
            ) : (
              <div className="words" style={spot(zone)}>
                {above}
                <h1 className={named ? 'script' : 'script soon'} tabIndex={-1}>{name}</h1>
                {below}
                {down}
              </div>
            )}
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
              <a className="line" href={calendarLink(words.event, date, main.time, place)} target="_blank" rel="noopener">Ajouter à mon agenda</a>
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

          {know.length > 0 && (
            <section className="know" id="infos">
              <Title small="Bon à savoir">Avant de venir</Title>
              <dl className="card rv">{know.map((k) => <div key={k.title}><dt>{k.title}</dt><dd>{k.text}</dd></div>)}</dl>
            </section>
          )}

          <Dress event={event} look={look} />

          {gallery.length > 0 && (
            <section className="album" id="photos">
              <Title small={words.photos[0]}>{words.photos[1]}</Title>
              <Gallery photos={gallery} title={words.event} />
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
              : <SealedReply seal={seal} hint={theme.reply}><GuestReplyForm slug={event.slug} event={event} /></SealedReply>}
          </section>
          </>
        )}

        <section className="thanks" id="merci">
          <div className="rv">
            <p className="script honor">{thanks(event) ?? words.closing}</p>
            <p>{words.wish}</p>
            <p className="sign">{words.sign}</p>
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
