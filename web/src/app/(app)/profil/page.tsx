import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { TabBar } from '@/components/TabBar';
import { VoiceButton } from '@/components/VoiceButton';
import { getProfile } from '@/lib/api';
import { displayPhone } from '@/lib/phone';
import { signOut } from '../actions';

export const metadata: Metadata = { title: 'Profil · Xew' };

const Chevron = () => <Icon name="next" size={20} />;

export default async function ProfileScreen() {
  const user = await getProfile();
  const national = displayPhone(user.phone);
  return (
    <>
      <main className="screen profile">
        <h1>Profil</h1>
        <div className="identity">
          <span className="avatar" aria-hidden="true">{user.displayName?.charAt(0).toUpperCase() ?? <Icon name="user" size={28} />}</span>
          <span>
            {user.displayName && <strong>{user.displayName}</strong>}
            <span>{national === user.phone ? national : `+221 ${national}`}</span>
          </span>
        </div>
        <Link href="/langue" className="row"><Icon name="speaker" /><strong>Langue</strong><span>{user.language === 'WO' ? 'Wolof' : 'Français'}</span><Chevron /></Link>
        <Link href="/bientot" className="row"><Icon name="lock" /><strong>Mes paiements</strong><Chevron /></Link>
        <Link href="/bientot" className="row"><Icon name="bell" /><strong>Notifications</strong><span>WhatsApp</span><Chevron /></Link>
        <VoiceButton clip="accueil" language={user.language} className="row"><Icon name="mic" /><strong>Aide à la voix</strong><Chevron /></VoiceButton>
        <Link href="/bientot" className="row"><Icon name="whatsapp" /><strong>Parler à une personne</strong><Chevron /></Link>
        <form action={signOut}><button className="row sign-out"><Icon name="close" /><strong>Se déconnecter</strong></button></form>
      </main>
      <TabBar active="profil" />
    </>
  );
}
