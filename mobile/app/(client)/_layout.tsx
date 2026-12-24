import { Stack } from 'expo-router';
import { colors } from '@/theme';

export const unstable_settings = { anchor: '(tabs)' };

/** Les écrans d'une personne connectée. */
export default function ClientLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.lin } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="creer" />
      <Stack.Screen name="generation" options={{ animation: 'fade' }} />
      <Stack.Screen name="apercu" />
      <Stack.Screen name="en-ligne" options={{ animation: 'fade' }} />
      <Stack.Screen name="invites" />
      <Stack.Screen name="recus" />
      <Stack.Screen name="histoire" />
      <Stack.Screen name="ma-langue" />
      <Stack.Screen name="bientot" />
    </Stack>
  );
}
