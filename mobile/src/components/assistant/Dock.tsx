import { type RefObject, useState } from 'react';
import { Animated, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Phase } from '@/assistant/live-voice';
import { colors, fonts } from '@/theme';
import { Breathing } from '@/components/ui/Breathing';
import { Icon } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';

const LABELS: Record<Phase, string> = { idle: 'Appuie et parle', connecting: 'Un instant…', listening: 'Je t’écoute', speaking: 'Xew te parle' };

type Props = {
  phase: Phase;
  /** La force de la voix, entre 0 et 1 : le micro montre qu'il entend. */
  level: RefObject<Animated.Value>;
  writing: boolean;
  onMicrophone: () => void;
  onKeyboard: () => void;
  onWrite: (text: string) => void;
};

/** Le bas de l'écran Xew IA : photos, micro, clavier. */
export function Dock({ phase, level, writing, onMicrophone, onKeyboard, onWrite }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const live = phase !== 'idle';
  const ready = live && phase !== 'connecting';
  const send = () => {
    if (!ready || !text.trim()) return;
    onWrite(text.trim());
    setText('');
  };
  return (
    <View style={[styles.dock, { paddingBottom: 18 + insets.bottom }]}>
      {writing && (
        <View style={styles.form}>
          <TextInput
            accessibilityLabel="Écris à Xew" placeholder="Écris à Xew" placeholderTextColor={colors.gris} maxLength={500} maxFontSizeMultiplier={1.2}
            returnKeyType="send" submitBehavior="submit" value={text} onChangeText={setText} onSubmitEditing={send} style={styles.input}
          />
          <Press label="Envoyer" disabled={!ready} onPress={send} style={styles.send}><Icon name="send" color={colors.blanc} /></Press>
        </View>
      )}
      <View style={styles.buttons}>
        <Press label="Photos" disabled style={[styles.side, { opacity: 0.45 }]}><Icon name="image" /></Press>
        <Press testID="micro" label={live ? 'Arrêter' : 'Appuie et parle'} onPress={onMicrophone} style={[styles.ring, phase === 'speaking' && { borderColor: colors.petrole }]}>
          <Animated.View style={[styles.halo, { transform: [{ scale: level.current.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }] }]} />
          <Breathing on={phase === 'connecting'} period={700} style={styles.mic}><Icon name={live ? 'close' : 'mic'} size={44} weight={2.2} color={colors.blanc} /></Breathing>
        </Press>
        <Press label="Clavier" accessibilityState={{ selected: writing }} onPress={onKeyboard} style={[styles.side, writing && { backgroundColor: colors.sable }]}><Icon name="key" /></Press>
      </View>
      <Txt accessibilityLiveRegion="polite" size={15} weight={600} color={colors.petrole} style={{ marginTop: 2, textAlign: 'center' }}>{LABELS[phase]}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { paddingTop: 8, paddingHorizontal: 22, backgroundColor: colors.blanc },
  buttons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  side: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.lin, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 112, height: 112, borderRadius: 56, borderWidth: 2, borderColor: 'rgba(247, 160, 114, 0.5)', alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(242, 140, 90, 0.3)' },
  mic: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.abricot, alignItems: 'center', justifyContent: 'center' },
  form: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  input: { flex: 1, height: 48, paddingHorizontal: 16, borderWidth: 1.5, borderColor: colors.sable, borderRadius: 24, fontFamily: fonts[400], fontSize: 16, color: colors.abysse },
  send: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.petrole, alignItems: 'center', justifyContent: 'center' },
});
