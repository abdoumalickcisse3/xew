import { Stack } from 'expo-router';
import { useSession } from '@/auth/session';
import { colors } from '@/theme';

export const unstable_settings = { anchor: 'langue' };

/** Sans compte : la langue, le numéro, puis le code. */
export default function AuthLayout() {
  const { phone } = useSession();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.lin } }}>
      <Stack.Screen name="langue" />
      <Stack.Screen name="numero" />
      <Stack.Protected guard={phone !== null} redirectTo="numero">
        <Stack.Screen name="code" />
      </Stack.Protected>
    </Stack>
  );
}
