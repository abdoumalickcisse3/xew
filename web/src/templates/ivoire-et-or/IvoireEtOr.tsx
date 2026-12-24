import type { PublicEvent } from '@/lib/api';
import { monthGrid, shortDate, longDate, weekday, calendarLink, monthName, dayNumber } from '@/lib/dates';
import { Animations } from './Animations';
import { CopyAddress } from '../shared/CopyAddress';
import { Countdown } from '../shared/Countdown';
import { Gallery } from '../shared/Gallery';
import { Arrow, Finger } from '../shared/Guide';
import { GuestReplyForm } from '../shared/GuestReplyForm';
import { invitationFacts, when } from '../shared/facts';
import { About, Dress, Feast, type Look, Preparations, Shortcuts, Story, thanks, welcome } from '../shared/souvenirs/sections';
import { VERSES } from '../shared/verses';
import '../shared/fonts.css';
import './style.css';
import './themes.css';

const IMG = '/templates/ivoire-et-or';
const BLESSINGS = {
  MUSLIM: 'Avec la bénédiction d’Allah et la volonté de nos familles, nos deux chemins ont choisi de n’en former qu’un.',
  CHRISTIAN: 'Avec la grâce de Dieu et l’amour de nos familles, nos deux chemins ont choisi de n’en former qu’un.',
  OTHER: 'Avec l’amour de nos familles, nos deux chemins ont choisi de n’en former qu’un.',
};

const Heart = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M24 41s-15-9.2-15-20a8 8 0 0 1 15-4 8 8 0 0 1 15 4c0 10.8-15 20-15 20Z" />
  </svg>
);

const Flower = () => (
  <div className="hang" aria-hidden="true">
    <svg viewBox="0 0 40 40">
      <g style={{ fill: 'var(--gold)' }}><circle cx="20" cy="9" r="7" /><circle cx="31" cy="17" r="7" /><circle cx="27" cy="30" r="7" /><circle cx="13" cy="30" r="7" /><circle cx="9" cy="17" r="7" /></g>
      <circle cx="20" cy="21" r="5" style={{ fill: 'var(--on-deep)' }} />
      <circle cx="20" cy="21" r="2.4" style={{ fill: 'var(--gold)' }} />
    </svg>
  </div>
);

const LOOK: Look = { title: (small, text) => <div className="rv"><div className="caps">{small}</div><h2>{text}</h2></div>, album: 'frames' };

/** Modèle « Ivoire et or » : le site de Mamadou et Fatou, rempli par la fiche de n'importe quel mariage, dans le style choisi. */
export function IvoireEtOr({ event, preview = false }: { event: PublicEvent; preview?: boolean }) {
  const { moments, main, date, place, firstNames, title, religion, cover, gallery, location, maps, yango } = invitationFacts(event);
  const party = welcome(event);
  const verse = religion === 'OTHER' ? null : VERSES[religion];
  const henna = moments.find((m) => /henn/i.test(m.name));
  const marked = new Set(moments.map((m) => m.date));
  const menu = [
    ['histoire', 'Histoire'],
    ...(gallery.length ? [['photos', 'Photos']] : []),
    ...(henna ? [['henne', 'Henné']] : []),
    ['programme', 'Programme'],
    ['lieux', 'Lieu'],
    ['reponse', 'Réponse'],
    ['merci', 'Merci'],
  ];
  const names = (
    <>
      {firstNames[0]} <b>&amp;</b> {firstNames[1]}
    </>
  );

  return (
    <div className="ivoire" data-style={event.style}>
      <noscript>
        <style>{'.ivoire .intro{display:none}.ivoire .rv{opacity:1!important;transform:none!important}'}</style>
      </noscript>
      <Animations />
      <button type="button" className="intro" aria-label={`Ouvrir l’invitation de ${title}`}>
        {religion === 'MUSLIM' && <img className="bism" src={`${IMG}/bism.png`} alt="" />}
        <span className="pills">
          {moments.filter((m) => m.date).slice(0, 3).map((m, i) => (
            <span className="pill" key={i}>{m.name} · {shortDate(m.date!)}</span>
          ))}
        </span>
        <span className="script names">{names}</span>
        <span className="caps when">{longDate(date)}</span>
        <span className="env">
          <span className="back" />
          <span className="letter">
            <span className="caps">Vous êtes invités</span>
            <span className="script">{title}</span>
          </span>
          <span className="pocket" />
          <span className="flap">
            <svg viewBox="0 0 330 141" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H330L165 141Z" style={{ fill: 'var(--flap)', stroke: 'var(--line)' }} /></svg>
          </span>
          <span className="seal">{firstNames.map((p) => p?.[0]).join('')}<Finger /></span>
        </span>
        <span className="caps tap"><Arrow />Touchez pour ouvrir</span>
      </button>
      <div className="fx" aria-hidden="true" />

      <section className="hero" id="accueil">
        {cover ? <img className="fond" src={cover} alt={title} /> : <div className="fond decor"><img src={`${IMG}/rings.png`} alt="" /></div>}
        <div className="top"><span>{party?.families ?? 'Nous nous marions'}</span></div>
        <div className="txt">
          <h1 className="script names" style={{ margin: 0 }}>{names}</h1>
          <div className="date">{party ? party.invite : longDate(date)}</div>
          <div className="caps loc">{party ? longDate(date) : place}</div>
          <a className="scrolldown" href={party?.next ?? (verse ? '#verset' : '#date')}>
            <span className="sd-pill"><span className="sd-phone"><i /></span><span className="sd-txt">Faites défiler<small>{party ? 'pour entrer' : 'pour découvrir l’invitation'}</small></span></span>
          </a>
        </div>
      </section>

      {event.phase !== 'BEFORE' ? <Feast event={event} look={LOOK} preview={preview} /> : (
        <>
          {verse && (
            <section className="verse" id="verset">
              <div className="rv">
                <div className="q" aria-hidden="true">“</div>
                {verse.arabic && <p className="ar" lang="ar">{verse.arabic}</p>}
                <p className="fr">« {verse.text} »</p>
                <hr />
                <div className="caps gold">{verse.source}</div>
              </div>
            </section>
          )}

          <section id="date">
            <div className="rv wrap">
              <h2>Date à retenir</h2>
              <div className="month">{monthName(date)}</div>
              <div className="cal">
                {['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map((j) => <span className="h" key={j}>{j}</span>)}
                {monthGrid(date).map((d, i) => (
                  <span key={i} className={d === date ? 'd' : d && marked.has(d) ? 'hn' : undefined}>
                    {d === date && <Heart />}
                    {d && Number(dayNumber(d))}
                  </span>
                ))}
              </div>
              <img className="divider" src={`${IMG}/divider.png`} alt="" />
            </div>
          </section>

          <Flower />

          {event.story.length > 0 ? <Story event={event} look={LOOK} /> : (
            <section className="story" id="histoire">
              <div className="rv">
                <h2>Notre histoire</h2>
                <p>Il y a des rencontres que l’on n’attend pas, des histoires qui commencent simplement et qui deviennent une évidence : celle de vouloir avancer ensemble.</p>
                <p>{BLESSINGS[religion]}</p>
                <p>Parce que les plus belles histoires ne font que commencer…</p>
                <div className="script names shine">{title}</div>
              </div>
            </section>
          )}

          {gallery.length > 0 && (
            <>
              <Flower />
              <section className="gal-s" id="photos">
                <div className="rv">
                  <div className="caps">Avant le grand jour</div>
                  <h2>Nos souvenirs</h2>
                </div>
                <Gallery photos={gallery} title={title} />
              </section>
            </>
          )}

          {henna && (
            <section className="henne" id="henne">
              <div className="rv">
                <div className="lant"><video src={`${IMG}/lanterne.mp4`} poster={`${IMG}/lanterne.jpg`} autoPlay muted loop playsInline preload="none" aria-hidden="true" /></div>
                {henna.date && <div className="pill2">{when(henna)}</div>}
                <h2>{henna.name}</h2>
                <p className="htxt">Avant notre union, nous vous invitons à partager une soirée de henné tout en douceur, entre rires, chants et traditions, entourés de celles et ceux qui nous sont chers.</p>
                <div className="arch h"><video src={`${IMG}/henne.mp4`} poster={`${IMG}/henne.jpg`} autoPlay muted loop playsInline preload="none" aria-hidden="true" /></div>
              </div>
            </section>
          )}

          <section id="jour">
            <div className="rv">
              <div className="caps">Le grand jour approche</div>
              <h2>Notre mariage</h2>
              <Countdown until={`${date}T${main.time ?? '00:00'}:00Z`} />
            </div>
          </section>

          <section className="prog" id="programme">
            <div className="rv">
              <h2>Le programme</h2>
              <div className="tl">
                {moments.map((m, i) => (
                  <div className="it" key={i}>
                    <div className="day">{m.date ? dayNumber(m.date) : '…'}{m.date && <small>{weekday(m.date)}</small>}</div>
                    <div className="c">
                      <h3>{m.name}</h3>
                      {m.place && <p>{m.place}</p>}
                      <div className="quand">{when(m) || 'Date communiquée bientôt'}</div>
                      <About name={m.name} religion={religion} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <Dress event={event} look={LOOK} />

          <Preparations event={event} look={LOOK} />

          <section id="lieux">
            <div className="rv">
              <div className="caps">Comment nous rejoindre</div>
              <h2>Le lieu</h2>
              <div className="place">
                <div className="hd"><div className="caps gold">{when(main)}</div><h3>{place}</h3>{main.landmark && <p>Repère : {main.landmark}</p>}</div>
                {location && maps && yango && (
                  <>
                    <div className="map"><iframe loading="lazy" title="Carte du lieu" src={`https://maps.google.com/maps?q=${location.lat},${location.lon}&z=16&output=embed`} /></div>
                    <div className="btns">
                      <a href={maps} target="_blank" rel="noopener">Google Maps</a>
                      <a href={yango} target="_blank" rel="noopener">Yango</a>
                    </div>
                  </>
                )}
              </div>
              <div className="mini"><CopyAddress address={[place, main.landmark, maps].filter(Boolean).join(' · ')} /><a className="ghost" href={calendarLink(`Mariage de ${title}`, date, main.time, place)} target="_blank" rel="noopener">Ajouter à mon agenda</a></div>
            </div>
          </section>

          <section className="prog" id="reponse">
            <div className="rv">
              <div className="caps">Votre réponse</div>
              <h2>Serez-vous là ?</h2>
              {preview ? <p className="msg">Vos invités répondront ici, dès que l’invitation sera en ligne.</p> : <GuestReplyForm slug={event.slug} />}
            </div>
          </section>
        </>
      )}

      <section className="merci" id="merci">
        <div className="rv">
          <h2>{thanks(event) ?? 'Merci'}</h2>
          {cover && <div className="arch"><img src={cover} alt="" loading="lazy" /></div>}
          <p>Votre présence à nos côtés est le plus beau des cadeaux.</p>
          <p>Merci de partager avec nous ce jour de joie.</p>
          <div className="caps foot">{title} · {shortDate(date)} · {place}</div>
        </div>
      </section>

      {event.phase !== 'BEFORE' ? <Shortcuts event={event} /> : (
        <>
          <nav aria-label="Sections">{menu.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
          <div className="quick hero">
            <a href="#lieux" aria-label="Voir le lieu">
              <span className="o"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg></span>
              <small>LIEU</small>
            </a>
            <a href="#reponse" className="r" aria-label="Confirmer ma présence">
              <span className="o"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /><path d="M9 11l2 2 4-4" /></svg></span>
              <small>JE VIENS</small>
            </a>
          </div>
        </>
      )}
    </div>
  );
}
