import { StyleSheet, View } from 'react-native';
import type { Language } from '@/api';
import { seconds, type Utterance } from '@/assistant/live-voice';
import { colors } from '@/theme';
import { Breathing } from '@/components/ui/Breathing';
import { Icon } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';
import { CLIP_SECONDS, useVoice } from '@/assistant/voice';

/** Les barres du prototype : un dessin fixe, pas une mesure du son. */
const Wave = ({ bars, seed, color }: { bars: number; seed: number; color: string }) => (
  <View style={styles.wave}>
    {Array.from({ length: bars }, (_, i) => (
      <View key={i} style={{ width: 3, borderRadius: 2, backgroundColor: color, height: 6 + Math.abs(Math.sin(i * 1.7 + seed) * 16) + (i % 3) * 2 }} />
    ))}
  </View>
);

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** Un prix ne se coupe jamais en bout de ligne. */
const unbroken = (text: string) => text.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0');

type PromptProps = { clip: keyof typeof CLIP_SECONDS; language: Language; wolof: string; french: string };

/** Une phrase de Xew écrite d'avance, avec sa voix enregistrée. */
export function Prompt({ clip, language, wolof, french }: PromptProps) {
  const { playing, toggle } = useVoice(clip, language);
  return (
    <View style={[styles.bubble, styles.agent]}>
      <View style={styles.sound}>
        <Breathing on={playing}>
          <Press label="Écouter Xew" onPress={toggle} style={[styles.play, { backgroundColor: colors.petrole }]}><Icon name="play" size={22} weight={2} color={colors.lin} /></Press>
        </Breathing>
        <Wave bars={24} seed={1} color={colors.petrole} />
        <Txt size={11} color={colors.gris} style={styles.time}>{clock(CLIP_SECONDS[clip])}</Txt>
      </View>
      <Txt size={14} line={20} weight={500}>{wolof}</Txt>
      <Txt size={12} color={colors.grisClair} style={{ marginTop: -8 }}>{french}</Txt>
    </View>
  );
}

/** Le premier mot de Xew, avant que la conversation commence. */
export const Greeting = ({ language }: { language: Language }) => (
  <Prompt clip="salut" language={language} wolof="Salaam aleekum, nanga def ? Nettali ma, lan ngay préparer ?" french="Bonjour, comment vas-tu ? Raconte-moi, qu’est-ce qu’on prépare ?" />
);

export function Bubble({ utterance: u, onReplay }: { utterance: Utterance; onReplay: () => void }) {
  if (u.who === 'agent') {
    return (
      <View style={[styles.bubble, styles.agent]}>
        <View style={styles.sound}>
          <Press label="Réécouter Xew" onPress={onReplay} style={[styles.play, { backgroundColor: colors.petrole }]}><Icon name="play" size={22} weight={2} color={colors.lin} /></Press>
          <Wave bars={24} seed={1} color={colors.petrole} />
          <Txt size={11} color={colors.gris} style={styles.time}>{clock(seconds(u))}</Txt>
        </View>
        <Txt size={14} line={20} weight={500}>{unbroken(u.text)}</Txt>
      </View>
    );
  }
  if (!u.sound.length) {
    return u.text.trim() ? <View style={[styles.bubble, styles.person, styles.written]}><Txt size={14} line={20} color={colors.lin}>{u.text}</Txt></View> : null;
  }
  return (
    <View style={[styles.bubble, styles.person]}>
      <View style={styles.sound}>
        <Press label="Réécouter ma phrase" onPress={onReplay} style={[styles.play, { backgroundColor: colors.abricot }]}><Icon name="play" size={22} weight={2} color={colors.blanc} /></Press>
        <Wave bars={26} seed={3} color={colors.sable} />
      </View>
      <Txt size={11} color={colors.sable} style={styles.personTime}>{clock(seconds(u))}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { borderRadius: 22, gap: 10 },
  agent: { width: 300, maxWidth: '100%', padding: 14, backgroundColor: colors.blanc },
  person: { alignSelf: 'flex-end', width: 230, padding: 12, backgroundColor: colors.petrole },
  written: { width: 'auto', maxWidth: 280, paddingHorizontal: 16 },
  sound: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  play: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 28 },
  time: { marginLeft: 'auto' },
  personTime: { position: 'absolute', right: 12, bottom: 5 },
});
