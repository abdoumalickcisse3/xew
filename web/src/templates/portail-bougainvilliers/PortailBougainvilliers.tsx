import type { CSSProperties } from 'react';
import type { PublicEvent } from '@/lib/api';
import { calendarLink, longDate, readableTime, shortDate, weekday } from '@/lib/dates';
import { CopyAddress } from '../shared/CopyAddress';
import { Countdown } from '../shared/Countdown';
import { invitationFacts, when } from '../shared/facts';
import { Gallery } from '../shared/Gallery';
import { GuestReplyForm } from '../shared/GuestReplyForm';
import { MOMENT_PATHS, momentKind } from '../shared/moments';
import { SealedReply } from '../shared/SealedReply';
import { About, Dress, Feast, type Look, Preparations, Shortcuts, Story, thanks, welcome } from '../shared/souvenirs/sections';
import { VERSES } from '../shared/verses';
import { Animations } from './Animations';
import { lettersOf } from '../shared/letters';
import { PetalDate } from './PetalDate';
import '../shared/fonts.css';
import './fonts.css';
import './style.css';

const IMG = '/templates/portail-bougainvilliers';

/** Un titre sous sa guirlande de bougainvilliers. */
const Title = ({ small, children }: { small: string; children: string }) => (
  <div className="rv title">
    <img src={`${IMG}/guirlande.webp`} alt="" loading="lazy" />
    <div className="caps">{small}</div>
    <h2>{children}</h2>
  </div>
);

const Bell = () => <img className="bell" src={`${IMG}/cloche.webp`} alt="" loading="lazy" />;

const LOOK: Look = { title: (small, text) => <Title small={small}>{text}</Title>, album: 'line' };

/** Modèle « Le portail aux bougainvilliers » : un mur ocre de Gorée, un portail en fer forgé, un jardin au soleil. Tout vient de la fiche. */
export function PortailBougainvilliers({ event, preview = false }: { event: PublicEvent; preview?: boolean }) {
  const { moments, main, date, place, firstNames, title, religion, cover, gallery, location, maps, yango } = invitationFacts(event);
  const party = welcome(event);
  const verse = religion === 'OTHER' ? null : VERSES[religion];
  const names = <>{firstNames[0]}{firstNames[1] && <> <i>&amp;</i> {firstNames[1]}</>}</>;
  const { widest, all, stacked } = lettersOf(firstNames, 'Imperial Script');
  const shape = stacked ? 'script names' : 'script names together';

  return (
    <div className="portail" style={{ '--letters': widest, '--all': all } as CSSProperties}>
      <noscript>
        <style>{'.portail .gate,.portail .petals canvas,.portail .reveal,.portail .press{display:none!important}.portail .rv{opacity:1!important;transform:none!important}.portail .hidden-date,.portail .after{visibility:visible!important;height:auto!important;opacity:1!important}.portail .unfold{grid-template-rows:1fr!important;visibility:visible!important}'}</style>
      </noscript>
      <Animations />
      <button type="button" className="gate" aria-label={`Ouvrir l’invitation de ${title}`}>
        <span className="garden"><img src={`${IMG}/jardin.webp`} alt="" /></span>
        <span className="wall">
          <span className="leaf left"><img src={`${IMG}/grille.webp`} alt="" /></span>
          <span className="leaf right"><img src={`${IMG}/grille.webp`} alt="" /></span>
          <img src={`${IMG}/mur.webp`} alt="" fetchPriority="high" />
        </span>
        <span className="card"><img src={`${IMG}/guirlande.webp`} alt="" /><span className="caps">Vous êtes invités au mariage de</span><span className={shape}>{names}</span></span>
        <span className="hint caps">Poussez le portail</span>
        <span className="sun" />
      </button>
      <canvas className="wind" aria-hidden="true" />

      <main>
        <section className="hero" id="accueil">
          <span className="shade" aria-hidden="true" />
          <div className="scene">
            <span className="hole">
              <img className="view" src={cover ?? `${IMG}/jardin.webp`} alt={cover ? title : ''} />
              {!cover && <span className="initials script" aria-hidden="true">{firstNames[0]![0]}{firstNames[1] && <><i>&amp;</i>{firstNames[1][0]}</>}</span>}
            </span>
            <img src={`${IMG}/cadre.webp`} alt="" />
          </div>
          <div className="words">
            {religion === 'MUSLIM' && <span className="bism" role="img" aria-label="Bismillah" />}
            <p className="families">{party?.families ?? 'Avec la bénédiction de leurs familles'}</p>
            <h1 className={shape} tabIndex={-1}>{names}</h1>
            <p className="invite">{party?.invite ?? 'vous invitent à célébrer leur mariage'}</p>
            <a className="down" href={party?.next ?? '#date'} aria-label="Continuer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></a>
          </div>
        </section>

        {event.phase !== 'BEFORE' ? <Feast event={event} look={LOOK} preview={preview} /> : (
          <>
          {verse && (
            <section className="verse" id="verset">
              <div className="paper rv">
                {verse.arabic && <p className="ar" lang="ar">{verse.arabic}</p>}
                <p className="fr">« {verse.text} »</p>
                <div className="caps">{verse.source}</div>
              </div>
            </section>
          )}

          <Story event={event} look={LOOK} />

          <section className="day" id="date">
            <Title small="Le grand jour">Notre date</Title>
            <PetalDate date={longDate(date).replace(/^\S+\s/, '')}>
              <p className="script full">{weekday(date)}</p>
              <Countdown until={`${date}T${main.time ?? '00:00'}:00Z`} />
              <a className="line" href={calendarLink(`Mariage de ${title}`, date, main.time, place)} target="_blank" rel="noopener">Ajouter à mon agenda</a>
            </PetalDate>
          </section>

          <section className="program" id="programme">
            <Title small={moments.length > 1 ? 'Nos moments' : 'Notre moment'}>Le programme</Title>
            <div className="steps">
              <span className="vine" aria-hidden="true" />
              <ol>
                {moments.map((m, i) => (
                  <li key={i}>
                    <div className="paper tag rv">
                      <span className="disc"><svg viewBox="0 0 48 48" aria-hidden="true"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} /></svg></span>
                      <h3 className="script">{m.name}</h3>
                      <div className="caps">{m.date ? `${weekday(m.date)} ${shortDate(m.date)}` : 'Date communiquée bientôt'}</div>
                      {m.time && <div className="time">{readableTime(m.time)}</div>}
                      {m.place && <p>{m.place}</p>}
                      {m.landmark && <p className="soft">{m.landmark}</p>}
                      <About name={m.name} religion={religion} />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <Dress event={event} look={LOOK} />

          {gallery.length > 0 && (
            <section className="album" id="photos">
              <Title small="Avant le grand jour">Nos souvenirs</Title>
              <Gallery photos={gallery} title={title} />
            </section>
          )}

          <Preparations event={event} look={LOOK} />

          <section className="venue" id="lieu">
            <Title small="Comment nous rejoindre">Le lieu</Title>
            <div className="plate rv"><h3>{place}</h3></div>
            <div className="paper rv">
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
          </section>

          <section className="reply" id="reponse">
            <Title small="Votre réponse">Serez-vous là ?</Title>
            {preview
              ? <><Bell /><p className="msg">Vos invités répondront ici, dès que l’invitation sera en ligne.</p></>
              : <SealedReply seal={<Bell />} hint="Sonnez pour répondre"><GuestReplyForm slug={event.slug} /></SealedReply>}
          </section>
          </>
        )}

        <section className="thanks" id="merci">
          <span className="shade" aria-hidden="true" />
          <div className="rv">
            <p className="honor">{thanks(event) ?? 'Vous nous ferez honneur'}</p>
            <p>Votre présence à nos côtés est le plus beau des cadeaux.</p>
            <div className={`${shape} sign`}>{names}</div>
            <div className="caps">{shortDate(date)} · {place}</div>
          </div>
          <img className="spray" src={`${IMG}/coin.webp`} alt="" loading="lazy" /><img className="spray right" src={`${IMG}/coin.webp`} alt="" loading="lazy" />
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
