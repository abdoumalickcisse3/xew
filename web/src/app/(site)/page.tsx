import type { Metadata, Viewport } from 'next';
import { Album } from '@/components/site/Album';
import { ChosenDateProvider } from '@/components/site/ChosenDate';
import { Custom } from '@/components/site/Custom';
import { Footer } from '@/components/site/Footer';
import { Header } from '@/components/site/Header';
import { Hero } from '@/components/site/Hero';
import { PickDate } from '@/components/site/PickDate';
import { Pricing } from '@/components/site/Pricing';
import { Questions } from '@/components/site/Questions';
import { Space } from '@/components/site/Space';
import { Styles } from '@/components/site/Styles';
import { Symbols } from '@/components/site/Symbols';
import { Voice } from '@/components/site/Voice';
import { Word } from '@/components/site/Word';
import '@/components/site/site.css';

const title = 'Xew : l’invitation de ta fête, prête à partager';
const description = 'Mariage, baptême, anniversaire : réponds à quelques questions, choisis ton modèle, et Xew crée le site, l’affiche et la vidéo de ta fête.';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.XEW_WEB_URL ?? 'http://localhost:3000'),
  title, description, openGraph: { title, description, locale: 'fr_SN', images: '/site/musulman.webp' },
};
export const viewport: Viewport = { themeColor: '#0a3338' };

/** Le site vitrine. */
export default function Home() {
  return (
    <div className="vitrine">
      <Symbols />
      <a className="skip" href="#contenu">Aller au contenu</a>
      <Header />
      <ChosenDateProvider>
        <main id="contenu">
          <Hero />
          <Word />
          <Voice />
          <Styles />
          <Space />
          <Album />
          <Custom />
          <Pricing />
          <Questions />
          <PickDate />
        </main>
      </ChosenDateProvider>
      <Footer />
    </div>
  );
}
