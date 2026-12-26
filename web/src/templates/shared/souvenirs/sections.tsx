import type { ReactNode } from 'react';
import type { PublicEvent } from '@/lib/api';
import { longDate, readableTime } from '@/lib/dates';
import { Gallery } from '../Gallery';
import { invitationFacts, when } from '../facts';
import { momentKind, momentText } from '../moments';
import { Album } from './Album';
import { AddPhotos } from './AddPhotos';
import { LeaveWord } from './LeaveWord';
import { liveMoments } from './live';
import { hostsOf } from '../hosts';
import { type AlbumKind, caption } from './steps';
import { Words } from './Words';
import './souvenirs.css';

/** Ce qu'un modèle prête aux sections communes : son titre, son album, et ses fonds s'il en alterne deux. */
export type Look = { title: (small: string, text: string) => ReactNode; album: AlbumKind; plain?: string; strong?: string };
type Props = { event: PublicEvent; look: Look };

/** L'accueil change de mots le jour de la fête, puis après. Avant, chaque modèle garde les siens. */
export function welcome({ phase, keepsMemories }: PublicEvent) {
  if (phase === 'DURING') return { families: 'C’est aujourd’hui !', invite: 'vous attendent, entrez dans la fête', next: '#maintenant' };
  if (phase === 'AFTER') return { families: 'Merci d’avoir été là', invite: keepsMemories ? 'ont gardé une place pour vous dans leur album' : 'vous remercient de tout cœur', next: keepsMemories ? '#album' : '#merci' };
  return undefined;
}

export const thanks = ({ phase }: PublicEvent) => ({ BEFORE: undefined, DURING: 'À tout de suite', AFTER: 'Merci pour tout' })[phase];

/** Les raccourcis du bas, quand l'invitation n'attend plus de réponse. */
export function Shortcuts({ event }: { event: PublicEvent }) {
  const links = [
    ...(event.phase === 'DURING' ? [['#maintenant', 'Maintenant']] : []),
    ...(event.phase === 'AFTER' && event.keepsMemories ? [['#album', 'L’album']] : []),
    ...(event.openToGuests ? [['#vos-photos', 'Mes photos'], ['#mots', 'Un mot']] : event.words.length ? [['#mots', 'Vos mots']] : []),
  ];
  return <nav aria-label="Raccourcis" hidden={!links.length}>{links.map(([to, name], i) => <a key={to} href={to} className={i ? undefined : 'yes'}>{name}</a>)}</nav>;
}

/** « Notre histoire » : quelques dates, de la rencontre au grand jour. */
export const Story = ({ event: { story }, look }: Props) => story.length > 0 && (
  <section className={`sv-story ${look.plain ?? ''}`} id="histoire">
    {look.title(story.length > 1 ? 'Nos dates' : 'Une date', 'Notre histoire')}
    <ol>{story.map((s, i) => <li className="rv" key={i}><b>{s.when}</b><div><h3>{s.title}</h3>{s.text && <p>{s.text}</p>}</div></li>)}</ol>
  </section>
);

/** Une tenue dessinée aux couleurs choisies : la première habille le boubou, la deuxième le brode. */
export const Dress = ({ event: { dress }, look }: Props) => dress.length > 0 && (
  <section className={`sv-dress ${look.plain ?? ''}`} id="tenue">
    {look.title('Pour les photos', 'Tenue conseillée')}
    <div className={dress.length > 1 ? 'looks' : 'looks one'}>{dress.map((d, i) => (
      <div className="look rv" key={i}>
        <svg viewBox="0 0 120 130" aria-hidden="true">
          <path className="cloth" d="M44 10 14 30 4 78l20 6-4 40h80l-4-40 20-6-10-48-30-20c-8 9-24 9-32 0Z" fill={d.colors[0]} />
          <path d="M44 10c4 18 10 34 16 44 6-10 12-26 16-44M60 54v70M50 62l10 8 10-8M50 74l10 8 10-8" fill="none" stroke={d.colors[1] ?? '#c79a4b'} strokeWidth="2.6" />
        </svg>
        <h3>{d.name}</h3><p>{d.text}</p>
        <div className="dots" aria-hidden="true">{d.colors.map((c) => <i key={c} style={{ background: c }} />)}</div>
      </div>
    ))}</div>
  </section>
);

/** Une phrase sous un moment que tout le monde ne connaît pas : le takk, le céet, la dot. */
export const About = ({ name, religion, type }: { name: string; religion: PublicEvent['religion']; type?: PublicEvent['type'] }) => {
  const text = momentText(name, religion, type);
  return text && <p className="sv-about">{text}</p>;
};

/** Les photos d'avant la fête, posées comme des tirages. */
export function Preparations({ event, look }: Props) {
  const photos = event.memories.filter((m) => m.moment === 'BEFORE');
  return photos.length > 0 && (
    <section className={`sv-wall-of ${look.plain ?? ''}`} id="album">
      {look.title('En coulisses', 'Les préparatifs')}
      <div className="polas">{photos.slice(0, 9).map((p, i) => <figure className="pola rv" key={p.id}><img src={i < 3 ? p.src : p.small} alt={`Les préparatifs, photo ${i + 1}`} loading="lazy" /></figure>)}</div>
    </section>
  );
}

function Live({ event, look }: Props) {
  const { place, location, maps } = invitationFacts(event);
  const { now, started, next } = liveMoments(event);
  return (
    <section className={`sv-live ${look.strong ?? ''}`} id="maintenant">
      {look.title('En direct', started ? 'En ce moment' : 'Bientôt')}
      <div className="now rv">
        <span className="pulse" aria-hidden="true" />
        <h3>{now.name}</h3>
        <p>{[!started && now.time && readableTime(now.time), now.place ?? place].filter(Boolean).join(' · ')}</p>
        {now.landmark && <p>{now.landmark}</p>}
        {location && maps && (now.place ?? place) === place && <a className="send" href={maps} target="_blank" rel="noopener">Y aller</a>}
      </div>
      {next && <div className="next rv"><span className="caps">Ensuite</span><strong>{next.name}</strong><span>{[when(next), next.place].filter(Boolean).join(' · ')}</span></div>}
    </section>
  );
}

const GuestPhotos = ({ event, look, preview }: Props & { preview: boolean }) => {
  const photos = event.memories.filter((m) => m.moment === 'DURING').reverse();
  if (!event.openToGuests && !(preview && event.phase === 'DURING')) return null;
  return (
    <section className={`sv-share ${look.plain ?? ''}`} id="vos-photos">
      {look.title('Vous êtes nos photographes', 'Ajoutez vos photos')}
      <AddPhotos slug={event.slug} hosts={hostsOf(event.type)} preview={preview} />
      {event.phase === 'DURING' && photos.length > 0 && (
        <div className="polas">{photos.slice(0, 12).map((p) => <figure className="pola rv" key={p.id}><img src={p.small} alt={caption(p)} loading="lazy" /><figcaption>{caption(p)}</figcaption></figure>)}</div>
      )}
    </section>
  );
};

const GuestWords = ({ event, look, preview }: Props & { preview: boolean }) => {
  const open = event.openToGuests || (preview && event.phase === 'DURING');
  if (!open && !event.words.length) return null;
  return (
    <section className={`sv-words ${look.strong ?? ''}`} id="mots">
      {look.title(open ? 'Écrit ou à la voix' : 'Ce que vous nous avez dit', open ? `Un mot pour ${hostsOf(event.type)}` : 'Vos mots')}
      {event.words.length > 0 && <Words words={event.words} />}
      {open && <LeaveWord slug={event.slug} hosts={hostsOf(event.type)} preview={preview} />}
    </section>
  );
};

/** Le jour de la fête et après : ce qui remplace l'invitation, sous le même lien. */
export function Feast({ event, look, preview = false }: Props & { preview?: boolean }) {
  const { gallery, title, firstNames, date } = invitationFacts(event);
  const souvenirs = event.keepsMemories || preview && event.memories.length > 0;
  if (event.phase === 'DURING') return <><Live event={event} look={look} />{souvenirs && <><GuestPhotos event={event} look={look} preview={preview} /><GuestWords event={event} look={look} preview={preview} /></>}</>;
  return (
    <>
      {souvenirs && (
        <section className={`sv-book-of ${look.strong ?? ''}`} id="album">
          {look.title('Avant, pendant, après', 'Notre album')}
          {event.memories.length > 0
            ? <Album kind={look.album} photos={event.memories} names={firstNames} date={longDate(date).replace(/^\S+\s/, '')} />
            : <p className="sv-soon">L’album se prépare. Revenez le voir dans quelques jours.</p>}
          {event.memories.length > 0 && !preview && <a className="send sv-keep" href={`/i/${event.slug}/album`} download>Télécharger les photos</a>}
        </section>
      )}
      {!souvenirs && gallery.length > 0 && <section className={`album ${look.plain ?? ''}`} id="photos">{look.title('Avant le grand jour', 'Nos souvenirs')}<Gallery photos={gallery} title={title} /></section>}
      {souvenirs && <><GuestPhotos event={event} look={look} preview={preview} /><GuestWords event={event} look={look} preview={preview} /></>}
    </>
  );
}
