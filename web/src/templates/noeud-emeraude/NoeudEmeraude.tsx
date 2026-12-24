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
import { RibbonDate } from './RibbonDate';
import '../shared/fonts.css';
import './fonts.css';
import './style.css';

const IMG = '/templates/noeud-emeraude';

/** Un titre écrit sur un ruban de satin. */
const Title = ({ small, children }: { small: string; children: string }) => (
  <div className="rv">
    <div className="caps">{small}</div>
    <h2><img src={`${IMG}/bande.webp`} alt="" loading="lazy" /><span>{children}</span></h2>
  </div>
);

const Gem = ({ lazy }: { lazy?: boolean }) => <img className="gem" src={`${IMG}/bijou.webp`} alt="" loading={lazy ? 'lazy' : undefined} />;

const LOOK: Look = { title: (small, text) => <Title small={small}>{text}</Title>, album: 'folding' };

/** Modèle « Le nœud d'émeraude » : un écrin de soie verte, fermé d'un nœud de satin et d'un bijou. Tout vient de la fiche. */
export function NoeudEmeraude({ event, preview = false }: { event: PublicEvent; preview?: boolean }) {
  const { moments, main, date, place, firstNames, title, religion, cover, gallery, location, maps, yango } = invitationFacts(event);
  const party = welcome(event);
  const verse = religion === 'OTHER' ? null : VERSES[religion];
  const names = <>{firstNames[0]}{firstNames[1] && <> <i>&amp;</i> {firstNames[1]}</>}</>;
  // Deux prénoms courts tiennent sur une ligne ; deux longs passent l'un sous l'autre.
  const all = firstNames.join('').length + 2;
  const shape = all > 17 ? 'script names' : 'script names together';

  return (
    <div className="emeraude" style={{ '--letters': Math.max(...firstNames.map((n) => n.length)), '--all': all } as CSSProperties}>
      <noscript>
        <style>{'.emeraude .gift,.emeraude .cover,.emeraude .reveal,.emeraude .press{display:none!important}.emeraude .rv{opacity:1!important;transform:none!important}.emeraude .after{visibility:visible!important;height:auto!important;opacity:1!important}.emeraude .unfold{grid-template-rows:1fr!important;visibility:visible!important}'}</style>
      </noscript>
      <Animations />
      <button type="button" className="gift" aria-label={`Ouvrir l’invitation de ${title}`}>
        <span className="flood" />
        <span className="beam" />
        <span className="lid top"><span className="label"><span className="caps">Vous êtes invités au mariage de</span><span className={shape}>{names}</span></span><span className="sheen" /></span>
        <span className="lid low"><span className="sheen" /></span>
        <img className="bow" src={`${IMG}/defait-00.webp`} alt="" />
        <canvas className="bow" />
        <Gem />
        <span className="hint caps">Touchez le nœud</span>
      </button>
      <canvas className="dust" aria-hidden="true" />

      <main>
        <section className="hero" id="accueil">
          <div className="scene">
            <span className="hole">
              {cover
                ? <img className="view" src={cover} alt={title} />
                : <span className="view script" aria-hidden="true">{firstNames[0]![0]}{firstNames[1] && <><i>&amp;</i>{firstNames[1][0]}</>}</span>}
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
            <RibbonDate date={longDate(date).replace(/^\S+\s/, '')}>
              <p className="script full">{weekday(date)}</p>
              <Countdown until={`${date}T${main.time ?? '00:00'}:00Z`} />
              <a className="line" href={calendarLink(`Mariage de ${title}`, date, main.time, place)} target="_blank" rel="noopener">Ajouter à mon agenda</a>
            </RibbonDate>
          </section>

          <section className="program" id="programme">
            <Title small={moments.length > 1 ? 'Nos moments' : 'Notre moment'}>Le programme</Title>
            <div className="steps">
              <span className="fall" aria-hidden="true"><Gem lazy /></span>
              <ol>
                {moments.map((m, i) => (
                  <li key={i}>
                    <div className="paper tag rv">
                      <svg viewBox="0 0 48 48" aria-hidden="true"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} /></svg>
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
            <div className="paper rv">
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
          </section>

          <section className="reply" id="reponse">
            <Title small="Votre réponse">Serez-vous là ?</Title>
            {preview
              ? <><Gem lazy /><p className="msg">Vos invités répondront ici, dès que l’invitation sera en ligne.</p></>
              : <SealedReply seal={<Gem lazy />} hint="Touchez le bijou pour répondre"><GuestReplyForm slug={event.slug} /></SealedReply>}
          </section>
          </>
        )}

        <section className="thanks" id="merci">
          <img className="knot" src={`${IMG}/noeud.webp`} alt="" loading="lazy" />
          <div className="rv">
            <p className="honor">{thanks(event) ?? 'Vous nous ferez honneur'}</p>
            <p>Votre présence à nos côtés est le plus beau des cadeaux.</p>
            <div className={`${shape} sign`}>{names}</div>
            <div className="caps">{shortDate(date)} · {place}</div>
          </div>
          <img className="spray" src={`${IMG}/arums.webp`} alt="" loading="lazy" /><img className="spray right" src={`${IMG}/arums.webp`} alt="" loading="lazy" />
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
