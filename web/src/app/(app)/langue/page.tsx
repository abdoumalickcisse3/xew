import type { Metadata } from 'next';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { VoiceButton } from '@/components/VoiceButton';
import type { Language } from '@/lib/api';
import { chooseLanguage } from '../actions';

export const metadata: Metadata = { title: 'Choisis ta langue · Xew' };

function LanguageCard({ language, name, hint }: { language: Language; name: string; hint: string }) {
  return (
    <div className={`language-card ${language.toLowerCase()}`}>
      <button name="language" value={language}>
        <strong>{name}</strong>
        <span>{hint}</span>
      </button>
      <VoiceButton clip="langue" language={language} label={`Écouter en ${name.toLowerCase()}`} className="round-voice">
        <Icon name="speaker" size={32} />
      </VoiceButton>
    </div>
  );
}

export default function LanguageScreen() {
  return (
    <main className="screen language">
      <Logo size={64} />
      <h1 lang="wo">Dalal ak jàmm</h1>
      <p>Bienvenue. Choisis ta langue.</p>
      <form action={chooseLanguage}>
        <LanguageCard language="WO" name="Wolof" hint="Bësal ngir déglu" />
        <LanguageCard language="FR" name="Français" hint="Appuie pour écouter" />
      </form>
      <div className="notice">
        <Icon name="mic" size={30} />
        <p>Tout se fait à la voix. Pas besoin de savoir lire ou écrire.</p>
      </div>
    </main>
  );
}
