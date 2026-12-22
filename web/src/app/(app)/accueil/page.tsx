import type { Metadata } from 'next';
import Link from 'next/link';
import { CountdownPill, EventLink, EventThumb } from '@/components/EventCard';
import { Icon, type IconName } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { TabBar } from '@/components/TabBar';
import { VoiceButton } from '@/components/VoiceButton';
import type { Clip } from '@/components/voice';
import { getEvents, getProfile } from '@/lib/api';
import { todayInDakar } from '@/lib/dates';
import { sortByDate, toCard } from '@/lib/events';

export const metadata: Metadata = { title: 'Accueil · Xew' };

const TILES: { icon: IconName; name: string; clip: Clip }[] = [
  { icon: 'ring', name: 'Mariage', clip: 'mariage' },
  { icon: 'baby', name: 'Baptême', clip: 'bapteme' },
  { icon: 'cake', name: 'Anniversaire', clip: 'anniversaire' },
  { icon: 'star', name: 'Sur mesure', clip: 'sur-mesure' },
];

export default async function HomeScreen() {
  const [user, events] = await Promise.all([getProfile(), getEvents()]);
  const today = todayInDakar();
  const next = sortByDate(events).map((e) => toCard(e, today)).find((e) => !e.past);
  return (
    <>
      <main className="screen home">
        <header>
          <Logo size={36} />
          <strong>xew</strong>
          <Link href="/profil" className="avatar" aria-label="Mon profil">{user.displayName?.charAt(0).toUpperCase() ?? <Icon name="user" size={20} />}</Link>
        </header>
        <h1>Salaam{user.displayName && `, ${user.displayName.split(' ')[0]}`}</h1>
        <p>Quel est ton prochain grand jour ?</p>
        <Link href="/bientot" className="talk">
          <span className="talk-mic"><Icon name="mic" size={48} weight={2.2} /></span>
          <span>
            <strong>Appuie et parle</strong>
            <span>En wolof ou en français. L’IA crée ton invitation et tes affiches.</span>
            <em>Wolof · Français</em>
          </span>
        </Link>
        <h2>Choisis ton événement</h2>
        <div className="tiles">
          {TILES.map((t) => (
            <div key={t.name} className="tile">
              <Link href="/bientot"><span className="tile-icon"><Icon name={t.icon} /></span>{t.name}</Link>
              <VoiceButton clip={t.clip} language={user.language} label={`Écouter : ${t.name}`} className="tile-voice"><Icon name="speaker" size={20} /></VoiceButton>
            </div>
          ))}
        </div>
        {next && (
          <>
            <h2>Mes événements</h2>
            <EventLink event={next} className="next-event">
              <EventThumb event={next} />
              <span><strong>{next.title}</strong><small>{next.summary}</small></span>
              <CountdownPill event={next} />
            </EventLink>
          </>
        )}
      </main>
      <TabBar active="accueil" />
    </>
  );
}
