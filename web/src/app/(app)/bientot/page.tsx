import { Icon } from '@/components/Icon';
import { TabBar } from '@/components/TabBar';

/** Provisoire : tient la place des écrans de la maquette qui ne sont pas encore codés. */
export default function ComingSoonScreen() {
  return (
    <>
      <main className="screen soon">
        <span><Icon name="mic" size={48} weight={2.2} /></span>
        <h1>Bientôt</h1>
        <p>Cette partie de Xew arrive très vite.</p>
      </main>
      <TabBar />
    </>
  );
}
