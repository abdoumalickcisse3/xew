import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { YoungSerif_400Regular } from '@expo-google-fonts/young-serif/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/lib/session';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fonts, fontsError] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, YoungSerif_400Regular });
  const [session, setSession] = useState(false);
  const onReady = useCallback(() => setSession(true), []);
  const ready = fonts || fontsError !== null;
  useEffect(() => { if (ready && session) SplashScreen.hide(); }, [ready, session]);
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SessionProvider onReady={onReady}>{ready ? <Screens /> : null}</SessionProvider>
    </SafeAreaProvider>
  );
}

/** Chaque côté a ses écrans : une fois connectée, la personne ne revient pas en arrière vers la connexion. */
function Screens() {
  const { signedIn, phone } = useSession();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.lin } }}>
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Protected guard={!signedIn} redirectTo="(tabs)">
        <Stack.Screen name="langue" />
        <Stack.Screen name="numero" />
        <Stack.Protected guard={phone !== null} redirectTo="numero">
          <Stack.Screen name="code" />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={signedIn} redirectTo="langue">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="creer" />
        <Stack.Screen name="generation" options={{ animation: 'fade' }} />
        <Stack.Screen name="apercu" />
        <Stack.Screen name="ma-langue" />
        <Stack.Screen name="bientot" />
      </Stack.Protected>
    </Stack>
  );
}
