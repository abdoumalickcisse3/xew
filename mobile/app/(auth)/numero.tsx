import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { BackHeader } from '@/components/ui/BackHeader';
import { ErrorText } from '@/components/ui/ErrorText';
import { Icon } from '@/components/ui/Icon';
import { Keypad } from '@/components/auth/Keypad';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { VoiceButton } from '@/components/assistant/VoiceButton';
import { messageOf, requestCode } from '@/api';
import { formatPhone, nationalDigits } from '@/auth/phone';
import { useSession } from '@/auth/session';
import { colors, fonts } from '@/theme';

export default function PhoneScreen() {
  const router = useRouter();
  const { language, setPhone } = useSession();
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const change = (value: string) => {
    setError('');
    setDigits(nationalDigits(value));
  };
  const send = async () => {
    setSending(true);
    try {
      const { phone } = await requestCode({ phone: `+221${digits}`, language });
      setPhone(phone);
      router.push('/code');
    } catch (e) {
      setError(messageOf(e));
    }
    setSending(false);
  };

  return (
    <Screen>
      <BackHeader to="/langue" title="Ton numéro" />
      <Txt color={colors.gris} style={{ marginTop: 22 }}>On t’envoie un code par SMS ou WhatsApp.</Txt>
      <View style={styles.field}>
        <View style={styles.prefix}><Txt size={20} line={32} weight={600} color={colors.petrole}>+221</Txt></View>
        {/* Nos touches remplacent le clavier du téléphone, sans bloquer le collage ni le remplissage automatique. */}
        <TextInput
          accessibilityLabel="Ton numéro de téléphone" placeholder="77 123 45 67" placeholderTextColor="#7a8b8d99"
          showSoftInputOnFocus={false} inputMode="none" autoComplete="tel-national" textContentType="telephoneNumber" maxFontSizeMultiplier={1.2}
          value={formatPhone(digits)} onChangeText={change} style={styles.input}
        />
      </View>
      <VoiceButton clip="numero" language={language} label="Écouter l’aide" place={{ alignSelf: 'flex-start', marginTop: 12 }} style={styles.listen}>
        <Icon name="speaker" size={22} />
        <Txt size={13} weight={500} color={colors.petrole}>Écouter l’aide</Txt>
      </VoiceButton>
      <Keypad onKey={(d) => change(digits + d)} onErase={() => change(digits.slice(0, -1))} />
      <ErrorText>{error}</ErrorText>
      <PrimaryButton icon="whatsapp" disabled={digits.length < 9 || sending} onPress={send}>{sending ? 'Envoi…' : 'Recevoir le code'}</PrimaryButton>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', height: 64, marginTop: 28, paddingHorizontal: 18, borderRadius: 18, borderWidth: 2, borderColor: colors.petrole, backgroundColor: colors.blanc },
  prefix: { paddingRight: 15, borderRightWidth: 2, borderColor: colors.sable },
  input: { flex: 1, height: '100%', marginLeft: 14, minWidth: 0, padding: 0, fontFamily: fonts[500], fontSize: 20, color: colors.abysse, outlineStyle: 'none' as never },
  listen: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, width: 160, height: 36, borderRadius: 18, backgroundColor: colors.sable },
});
