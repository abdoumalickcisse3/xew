import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useState } from 'react';
import { connectSession, getProfile, type Language, login, logout, updateLanguage, type User } from '@/api';
import { read, write } from './storage';

const TOKEN = 'xew_token';
const LANGUAGE = 'xew_language';

type Session = {
  signedIn: boolean;
  language: Language;
  user: User | null;
  /** Le numéro passe de l'écran « Ton numéro » à l'écran « Le code ». */
  phone: string | null;
  setPhone: (phone: string) => void;
  chooseLanguage: (language: Language) => Promise<void>;
  signIn: (code: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const Context = createContext<Session | null>(null);

export function useSession() {
  const session = use(Context);
  if (!session) throw new Error('useSession hors de SessionProvider');
  return session;
}

export function SessionProvider({ children, onReady }: { children: ReactNode; onReady: () => void }) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [language, setLanguage] = useState<Language>('WO');
  const [user, setUser] = useState<User | null>(null);
  const [phone, setPhone] = useState<string | null>(null);

  const open = useCallback(async (token: string | null) => {
    connectSession(token, () => void open(null));
    setSignedIn(token !== null);
    if (token === null) setUser(null);
    await write(TOKEN, token);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const [token, saved] = await Promise.all([read(TOKEN), read(LANGUAGE)]);
        if (saved === 'FR') setLanguage('FR');
        if (token) await open(token);
      } catch (e) {
        // Un trousseau illisible ne doit pas bloquer l'ouverture : la personne se reconnecte.
        console.warn(e);
      }
      setReady(true);
      onReady();
    })();
  }, [open, onReady]);

  const refresh = useCallback(async () => {
    const next = await getProfile();
    setUser(next);
    setLanguage(next.language);
  }, []);

  const session = useMemo<Session>(() => ({
    signedIn, language, user, phone, setPhone, refresh,
    chooseLanguage: async (next) => {
      setLanguage(next);
      await write(LANGUAGE, next);
      if (signedIn) setUser(await updateLanguage(next));
    },
    signIn: async (code) => {
      if (!phone) return;
      const { token, user: known } = await login({ phone, code, language });
      await open(token);
      setUser(known);
      setPhone(null);
      // La personne vient de choisir sa langue : ce choix compte plus que celui de sa dernière visite.
      if (known.language !== language) setUser(await updateLanguage(language).catch(() => known));
    },
    signOut: async () => {
      // Même si le serveur ne répond pas, ce téléphone est déconnecté.
      await logout().catch((e) => console.warn(e));
      await open(null);
    },
  }), [signedIn, language, user, phone, refresh, open]);

  return ready ? <Context value={session}>{children}</Context> : null;
}
