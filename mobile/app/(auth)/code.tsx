import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { BackHeader } from '@/components/ui/BackHeader';
import { ErrorText } from '@/components/ui/ErrorText';
import { Keypad } from '@/components/auth/Keypad';
import { Press } from '@/components/ui/Press';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { messageOf, requestCode } from '@/api';
import { displayPhone } from '@/auth/phone';
import { useSession } from '@/auth/session';
import { colors } from '@/theme';

const LENGTH = 4;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export default function CodeScreen() {
  const { phone, language, signIn } = useSession();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(60);

  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const type = (value: string) => {
    setError('');
    setCode(value.replace(/\D/g, '').slice(0, LENGTH));
  };
  const attempt = async (action: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (e) {
      setError(messageOf(e));
    }
    // Un code refusé s'efface : la personne retape les quatre chiffres.
    setCode('');
    setBusy(false);
  };
  const resend = async () => {
    const { resendInSeconds } = await requestCode({ phone: phone!, language });
    setWait(resendInSeconds ?? 60);
  };

  return (
    <Screen>
      <BackHeader to="/numero" title="Le code" />
      <Txt color={colors.gris} style={{ marginTop: 22 }}>Tape le code reçu au {displayPhone(phone ?? '')}.</Txt>
      <View style={styles.boxes}>
        {Array.from({ length: LENGTH }, (_, i) => (
          <View key={i} style={[styles.box, i === Math.min(code.length, LENGTH - 1) && styles.active]}>
            <Txt size={34} weight={600} color={colors.petrole}>{code[i] ?? ''}</Txt>
          </View>
        ))}
        {/* Champ invisible posé sur les cases : il reçoit le code collé ou proposé par le téléphone. */}
        <TextInput
          accessibilityLabel="Code à 4 chiffres" autoFocus showSoftInputOnFocus={false} inputMode="none" caretHidden
          autoComplete="one-time-code" textContentType="oneTimeCode" value={code} onChangeText={type} style={styles.hidden}
        />
      </View>
      <Press disabled={wait > 0 || busy} onPress={() => attempt(resend)} style={styles.resend}>
        <Txt size={14} weight={500} color={colors.abricot}>{wait > 0 ? `Renvoyer le code dans ${clock(wait)}` : 'Renvoyer le code'}</Txt>
      </Press>
      <Keypad top={14} onKey={(d) => type(code + d)} onErase={() => type(code.slice(0, -1))} />
      <ErrorText>{error}</ErrorText>
      <PrimaryButton icon="check" disabled={code.length < LENGTH || busy} onPress={() => attempt(() => signIn(code))}>{busy ? 'Un instant…' : 'Valider'}</PrimaryButton>
    </Screen>
  );
}

const styles = StyleSheet.create({
  boxes: { flexDirection: 'row', gap: 10, marginTop: 28 },
  box: { flex: 1, height: 78, borderRadius: 20, borderWidth: 1.5, borderColor: colors.sable, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  active: { borderWidth: 2.5, borderColor: colors.abricot },
  hidden: { position: 'absolute', inset: 0, opacity: 0.01, color: 'transparent' },
  resend: { alignSelf: 'flex-start', marginTop: 14, paddingVertical: 6 },
});
