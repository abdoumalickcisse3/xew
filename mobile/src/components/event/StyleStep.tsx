import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { messageOf, saveStyle, type Style } from '@/api';
import { shortDate } from '@/lib/dates';
import { initialsOf } from '@/event/events';
import palettes from '@/event/styles.json';
import { colors } from '@/theme';
import type { StepProps } from './AfterPayment';
import { Prompt } from '@/components/assistant/Bubble';
import { ErrorText } from '@/components/ui/ErrorText';
import { mainOf } from '@/components/assistant/FactCard';
import { Icon } from '@/components/ui/Icon';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';

const GROUPS = { MUSLIM: 'Musulman', CHRISTIAN: 'Chrétien', MODERN: 'Moderne' } as const;
type Group = keyof typeof GROUPS | 'BAPTISM' | 'BIRTHDAY';
const STYLES = Object.keys(palettes) as Style[];

/** Écran « Style » du prototype. Un modèle touché est gardé, puis on passe aux photos. */
export function StyleStep({ sheet, language, talking, onChange, tell, onDone }: StepProps & { onDone: () => void }) {
  const { type, style, religion, names } = sheet.details;
  // Un baptême et un anniversaire ont leurs propres modèles : rien à trier.
  const own = type === 'BAPTISM' || type === 'BIRTHDAY' ? type : undefined;
  const usual: Group = own ?? (religion === 'MUSLIM' || religion === 'CHRISTIAN' ? religion : 'MODERN');
  const [group, setGroup] = useState<Group>(!style || palettes[style].groups.includes(usual) ? usual : (palettes[style].groups[0] as Group));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const date = mainOf(sheet)?.date;

  // Touché ou dit à l'agent, un nouveau modèle se voit coché un instant avant la suite.
  const first = useRef(style);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!style || style === first.current) return;
    const timer = setTimeout(() => done.current(), 700);
    return () => clearTimeout(timer);
  }, [style]);

  const choose = async (next: Style) => {
    if (next === style) return onDone();
    setBusy(true);
    setError('');
    try {
      onChange(await saveStyle(sheet.id, next));
      tell(`La personne a touché le modèle ${palettes[next].name} : il est gardé. L’écran montre maintenant les boutons pour les photos.`);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 14 }}>
      {!talking && <Prompt clip="style" language={language} wolof="Léegi, tànnal sa model ! Bi la gëna neex, bësal ci kawam." french="Choisis un modèle pour ton invitation. Touche celui que tu préfères." />}
      {!own && <View style={styles.groups}>
        {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => (
          <Press key={g} label={GROUPS[g]} accessibilityState={{ selected: g === group }} hitSlop={5} onPress={() => setGroup(g)} style={[styles.group, g === group && { backgroundColor: colors.petrole }]}>
            <Txt size={13} weight={500} color={g === group ? colors.blanc : colors.petrole}>{GROUPS[g]}</Txt>
          </Press>
        ))}
      </View>}
      <ScrollView key={group} horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.cards}>
        {STYLES.filter((s) => palettes[s].groups.includes(group)).map((s) => {
          const p = palettes[s];
          const chosen = s === style;
          return (
            <Press key={s} label={`Modèle ${p.name}`} accessibilityState={{ selected: chosen }} disabled={busy} onPress={() => void choose(s)} style={[styles.card, { backgroundColor: p.back }, chosen && styles.chosen]}>
              <View style={[styles.frame, { borderColor: p.frame }]}>
                <Txt title size={24} color={p.ink}>{initialsOf(names)}</Txt>
                {date && <Txt size={10} color={p.accent}>{shortDate(date)}</Txt>}
              </View>
              <Txt size={13} weight={600} color={p.label} numberOfLines={1}>{p.name}</Txt>
              {chosen && <View style={styles.check}><Icon name="check" size={14} weight={3} color={colors.blanc} /></View>}
            </Press>
          );
        })}
      </ScrollView>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  groups: { flexDirection: 'row', gap: 8 },
  group: { height: 34, paddingHorizontal: 16, borderRadius: 17, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  // La bande va jusqu'aux bords de l'écran : une carte coupée dit qu'il y en a d'autres.
  strip: { marginHorizontal: -20 },
  cards: { gap: 10, paddingHorizontal: 20 },
  card: { width: 140, height: 186, borderRadius: 18, borderWidth: 1, borderColor: '#d9d2c3', alignItems: 'center', justifyContent: 'center', gap: 14 },
  chosen: { borderWidth: 3, borderColor: colors.abricot },
  frame: { width: 120, height: 120, borderWidth: 1, borderRadius: 10, gap: 6, alignItems: 'center', justifyContent: 'center' },
  check: { position: 'absolute', right: 7, bottom: 7, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.abricot, alignItems: 'center', justifyContent: 'center' },
});
