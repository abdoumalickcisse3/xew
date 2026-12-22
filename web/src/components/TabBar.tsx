import Link from 'next/link';
import { Icon, type IconName } from './Icon';

type Tab = 'accueil' | 'evenements' | 'albums' | 'profil';

const Item = ({ to, icon, active, children }: { to: string; icon: IconName; active?: boolean; children: string }) => (
  <Link href={to} aria-current={active ? 'page' : undefined}><Icon name={icon} />{children}</Link>
);

export function TabBar({ active }: { active?: Tab }) {
  return (
    <nav className="tabbar" aria-label="Menu">
      <Item to="/accueil" icon="home" active={active === 'accueil'}>Accueil</Item>
      <Item to="/evenements" icon="cal" active={active === 'evenements'}>Événements</Item>
      <Link href="/bientot" className="tabbar-mic" aria-label="Parler à Xew"><Icon name="mic" size={26} weight={2.2} /></Link>
      <Item to="/bientot" icon="image" active={active === 'albums'}>Albums</Item>
      <Item to="/profil" icon="user" active={active === 'profil'}>Profil</Item>
    </nav>
  );
}
