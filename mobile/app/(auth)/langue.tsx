import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Logo } from '@/components/ui/Logo';
import { Press } from '@/components/ui/Press';
import { Screen } from '@/components/ui/Screen';
import { Heading, Txt } from '@/components/ui/Txt';
import { VoiceButton } from '@/components/assistant/VoiceButton';
import type { Language } from '@/api';
import { useSession } from '@/auth/session';
import { colors } from '@/theme';

export default function LanguageScreen() {
  const router = useRouter();
  const { signedIn, chooseLanguage } = useSession();
  const { height } = useWindowDimensions();
  const choose = (language: Language) => {
    // Le choix est gardé sur le téléphone, même si le serveur ne répond pas.
    chooseLanguage(language).catch((e) => console.warn(e));
    if (signedIn) router.dismissTo('/profil');
    else router.push('/numero');
  };
  const card = (language: Language, name: string, hint: string) => {
    const dark = language === 'WO';
    return (
      <View style={[styles.card, dark && styles.dark]}>
        <Press label={`${name}. ${hint}`} onPress={() => choose(language)} style={styles.choose}>
          <Txt title size={28} line={40} color={dark ? colors.lin : colors.petrole}>{name}</Txt>
          <Txt size={14} color={dark ? colors.sable : colors.gris} style={{ marginTop: 2 }}>{hint}</Txt>
        </Press>
        <VoiceButton clip="langue" language={language} label={`Écouter en ${name.toLowerCase()}`} place={styles.voicePlace} style={[styles.voice, dark && { backgroundColor: colors.abricot }]}>
          <Icon name="speaker" size={32} color={dark ? colors.blanc : colors.petrole} />
        </VoiceButton>
      </View>
    );
  };
  return (
    <Screen top={Math.max(24, height * 0.04)} style={{ alignItems: 'center' }}>
      <Logo size={64} />
      <Heading size={32} line={45} style={{ marginTop: 22 }}>Dalal ak jàmm</Heading>
      <Txt color={colors.gris}>Bienvenue. Choisis ta langue.</Txt>
      <View style={styles.cards}>
        {card('WO', 'Wolof', 'Bësal ngir déglu')}
        {card('FR', 'Français', 'Appuie pour écouter')}
      </View>
      <View style={styles.notice}>
        <Icon name="mic" size={30} />
        <Txt size={14} line={20} style={{ flex: 1 }}>Tout se fait à la voix. Pas besoin de savoir lire ou écrire.</Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cards: { width: '100%', marginTop: 38, gap: 20 },
  card: { height: 130, borderRadius: 28, backgroundColor: colors.blanc, borderWidth: 1.5, borderColor: colors.sable },
  dark: { backgroundColor: colors.petrole, borderColor: colors.petrole },
  choose: { flex: 1, paddingLeft: 107, justifyContent: 'center', borderRadius: 28 },
  voicePlace: { position: 'absolute', left: 23, top: 32 },
  voice: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.lin, alignItems: 'center', justifyContent: 'center' },
  notice: { width: '100%', marginTop: 40, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 22, backgroundColor: colors.sable },
});
