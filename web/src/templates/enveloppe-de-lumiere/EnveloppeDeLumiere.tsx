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
import { SealedReply } from '../shared/SealedReply';
import '../shared/fonts.css';
import './fonts.css';
import './style.css';

const IMG = '/templates/enveloppe-de-lumiere';

const Seal = ({ initials }: { initials: (string | undefined)[] }) => (
  <span className="seal">
    <img src={`${IMG}/sceau.webp`} alt="" />
    <span className="script">{initials[0]}{initials[1] && <><i>&amp;</i>{initials[1]}</>}</span>
  </span>
);

/** L'arche de papier : les mariés derrière la dentelle, ou le jardin aux baobabs quand il n'y a pas de photo. */
const Scene = ({ photo, alt = '', lazy }: { photo?: string; alt?: string; lazy?: boolean }) => {
  const loading = lazy ? 'lazy' : undefined;
  return (
    <div className="scene">
      <img className={photo ? 'view photo' : 'view'} src={photo ?? `${IMG}/jardin.webp`} alt={photo ? alt : ''} loading={loading} />
      {['dentelle', 'ombre', 'arche'].map((layer) => <img key={layer} src={`${IMG}/${layer}.webp`} alt="" loading={loading} />)}
      <img className="flowers" src={`${IMG}/fleurs.webp`} alt="" loading={loading} />
    </div>
  );
};

const LOOK: Look = { title: (small, text) => <div className="rv"><div className="caps">{small}</div><h2>{text}</h2></div>, album: 'letters', strong: 'lit' };

/** Modèle « Enveloppe de lumière » : une enveloppe gaufrée comme un bazin, d'où sort la lumière. Tout vient de la fiche. */
export function EnveloppeDeLumiere({ event, preview = false }: { event: PublicEvent; preview?: boolean }) {
  const { moments, main, date, place, firstNames, title, religion, cover, gallery, location, maps, yango } = invitationFacts(event);
  const party = welcome(event);
  const verse = religion === 'OTHER' ? null : VERSES[religion];
  const initials = firstNames.map((n) => n[0]);
  // Deux prénoms courts tiennent sur une ligne ; deux longs passent l'un sous l'autre.
  const all = firstNames.join('').length + 2;

  return (
    <div className="enveloppe" style={{ '--letters': Math.max(...firstNames.map((n) => n.length)), '--all': all } as CSSProperties}>
      <noscript>
        <style>{'.enveloppe .letter,.enveloppe .scratch canvas,.enveloppe .tile:before,.enveloppe .reveal,.enveloppe .press{display:none!important}.enveloppe .rv{opacity:1!important;transform:none!important}.enveloppe .after{display:block!important;visibility:visible!important;height:auto!important;opacity:1!important}.enveloppe .unfold{grid-template-rows:1fr!important;visibility:visible!important}'}</style>
      </noscript>
      <Animations />
      <button type="button" className="letter" aria-label={`Ouvrir l’invitation de ${title}`}>
        <span className="flood" />
        <span className="halo" />
        <span className="pocket"><img src={`${IMG}/corps.webp`} alt="" /><img className="gilt" src={`${IMG}/corps-or.webp`} alt="" /></span>
        <img className="flap-shade" src={`${IMG}/rabat-ombre.webp`} alt="" />
        <span className="flap"><img src={`${IMG}/rabat.webp`} alt="" /><img className="gilt" src={`${IMG}/rabat-or.webp`} alt="" /><Seal initials={initials} /></span>
        <span className="hint caps">Touchez le sceau</span>
      </button>
      <canvas className="dust" aria-hidden="true" />

      <main>
        <section className="hero" id="accueil">
          <Scene photo={cover} alt={title} />
          <div className="words">
            {religion === 'MUSLIM' && <img className="bism" src="/templates/ivoire-et-or/bism.png" alt="Bismillah" />}
            <p className="families">{party?.families ?? 'Avec la bénédiction de leurs familles'}</p>
            <h1 className={all > 17 ? 'script names' : 'script names together'} tabIndex={-1}>{firstNames[0]}{firstNames[1] && <> <i>&amp;</i> {firstNames[1]}</>}</h1>
            <p className="invite">{party?.invite ?? 'vous invitent à célébrer leur mariage'}</p>
            <a className="down" href={party?.next ?? '#date'} aria-label="Continuer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></a>
          </div>
        </section>

        {event.phase !== 'BEFORE' ? <Feast event={event} look={LOOK} preview={preview} /> : (
          <>
          {verse && (
            <section className="verse lit" id="verset">
              <div className="rv">
                {verse.arabic && <p className="ar" lang="ar">{verse.arabic}</p>}
                <p className="fr">« {verse.text} »</p>
                <div className="caps">{verse.source}</div>
              </div>
            </section>
          )}

          <Story event={event} look={LOOK} />

          <section className="day" id="date">
            <div className="rv">
              <div className="caps">Le grand jour</div>
              <h2>Notre date</h2>
              <ScratchDate motif="diamond" day={String(Number(dayNumber(date)))} month={monthName(date).split(' ')[0]!} year={date.slice(0, 4)}>
                <p className="script full">{longDate(date)}</p>
                <Countdown until={`${date}T${main.time ?? '00:00'}:00Z`} />
                <a className="line" href={calendarLink(`Mariage de ${title}`, date, main.time, place)} target="_blank" rel="noopener">Ajouter à mon agenda</a>
              </ScratchDate>
            </div>
            <img className="sprig" src={`${IMG}/rameau.webp`} alt="" loading="lazy" /><img className="sprig right" src={`${IMG}/rameau.webp`} alt="" loading="lazy" />
          </section>

          <section className="program lit" id="programme">
            <div className="rv"><div className="caps">{moments.length > 1 ? 'Nos moments' : 'Notre moment'}</div><h2>Le programme</h2></div>
            <div className="steps">
              <span className="thread" aria-hidden="true" />
              <ol>
                {moments.map((m, i) => (
                  <li key={i}>
                    <span className="medal"><svg viewBox="0 0 48 48" aria-hidden="true"><path d={MOMENT_PATHS[momentKind(m.name, religion)]} /></svg></span>
                    <div className="slip rv">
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
              <div className="rv"><div className="caps">Avant le grand jour</div><h2>Nos souvenirs</h2></div>
              <Gallery photos={gallery} title={title} />
            </section>
          )}

          <Preparations event={event} look={LOOK} />

          <section className="venue" id="lieu">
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

          <section className="reply lit" id="reponse">
            <div className="rv">
              <div className="caps">Votre réponse</div>
              <h2>Serez-vous là ?</h2>
              {preview
                ? <><Seal initials={initials} /><p className="msg">Vos invités répondront ici, dès que l’invitation sera en ligne.</p></>
                : <SealedReply seal={<Seal initials={initials} />}><GuestReplyForm slug={event.slug} /></SealedReply>}
            </div>
          </section>
          </>
        )}

        <section className="thanks" id="merci">
          <Scene lazy />
          <div className="rv">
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
