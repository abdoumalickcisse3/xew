import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Logo } from '@/components/ui/Logo';
import { Press } from '@/components/ui/Press';
import { Heading, Txt } from '@/components/ui/Txt';
import { useSession } from '@/auth/session';
import { colors } from '@/theme';

export default function Splash() {
  const router = useRouter();
  const { signedIn } = useSession();
  // Passe seul à l'écran suivant : personne n'a à deviner qu'il faut toucher.
  useEffect(() => {
    if (signedIn) return;
    const t = setTimeout(() => router.replace('/langue'), 1800);
    return () => clearTimeout(t);
  }, [router, signedIn]);
  if (signedIn) return <Redirect href="/accueil" />;
  return (
    <Press label="Commencer" onPress={() => router.replace('/langue')} style={styles.splash}>
      <StatusBar style="light" />
      <Logo size={120} />
      <Heading size={64} line={90} color={colors.lin} style={{ marginTop: 20 }}>xew</Heading>
      <Txt size={17} color={colors.sable}>Le grand jour, coché.</Txt>
    </Press>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.petrole },
});
