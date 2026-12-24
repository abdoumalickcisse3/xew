import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { type EventResponse, getEvent, messageOf, saveSections } from '@/api';
import { BackHeader } from '@/components/ui/BackHeader';
import { ErrorText } from '@/components/ui/ErrorText';
import { Icon } from '@/components/ui/Icon';
import { LoadError } from '@/components/ui/LoadError';
import { Press } from '@/components/ui/Press';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { Heading, Txt } from '@/components/ui/Txt';
import { cleaned, CLOTHS, MAX_COLORS, MAX_DATES, missing, type Outfit, type StoryDate } from '@/event/sections';
import { useLoad } from '@/hooks/useLoad';
import { colors, fonts } from '@/theme';

/** « Notre histoire » et « Tenue conseillée » : deux sections du site, à remplir seulement si on veut. */
export default function StoryScreen() {
  const { fete } = useLocalSearchParams<{ fete: string }>();
  const { data, error, reload } = useLoad(useCallback(() => getEvent(fete), [fete]));
  return (
    <Screen top={14} style={{ paddingHorizontal: 20 }}>
      <BackHeader to={`/espace?fete=${fete}` as Href} title="Histoire et tenue" />
      {!data && !error && <ActivityIndicator color={colors.petrole} style={{ marginTop: 120 }} />}
      {error && !data && <LoadError message={error} onRetry={reload} />}
      {data && <Form key={data.id} event={data} />}
    </Screen>
  );
}

const EMPTY: StoryDate = { when: '', title: '', text: '' };
const EXAMPLES = [['2019', 'La rencontre'], ['2024', 'La demande'], ['2025', 'Les fiançailles'], ['2026', 'Un projet à deux'], ['2027', 'Le grand jour']] as const;

function Form({ event }: { event: EventResponse }) {
  const router = useRouter();
  const [story, setStory] = useState<StoryDate[]>(event.details.story?.length ? event.details.story : [EMPTY]);
  const [dress, setDress] = useState<Outfit[]>(() => ['Les dames', 'Les hommes'].map((name, i) => event.details.dress?.find((d) => d.name === name) ?? (event.details.dress?.[i] && !['Les dames', 'Les hommes'].includes(event.details.dress[i]!.name) ? event.details.dress[i]! : { name, text: '', colors: [] })));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const date = (i: number, part: Partial<StoryDate>) => { setError(''); setStory(story.map((s, k) => (k === i ? { ...s, ...part } : s))); };
  const outfit = (i: number, part: Partial<Outfit>) => { setError(''); setDress(dress.map((d, k) => (k === i ? { ...d, ...part } : d))); };
  const pick = (i: number, color: string) => {
    const chosen = dress[i]!.colors;
    if (chosen.includes(color)) outfit(i, { colors: chosen.filter((c) => c !== color) });
    else if (chosen.length < MAX_COLORS) outfit(i, { colors: [...chosen, color] });
  };
  const save = async () => {
    const problem = missing(story, dress);
    if (problem) return setError(problem);
    setBusy(true);
    setError('');
    try {
      await saveSections(event.id, cleaned(story, dress));
      router.dismissTo(`/espace?fete=${event.id}` as Href);
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };
  return (
    <>
      <Txt size={14} line={20} color={colors.gris} style={{ marginTop: 10 }}>Ces deux parties s’ajoutent au site. Ce que tu laisses vide n’apparaît pas.</Txt>

      <Heading size={22} line={30} style={styles.head}>Votre histoire</Heading>
      {story.map((s, i) => (
        <View key={i} style={styles.card}>
          <View style={styles.line}>
            <Field label={`Quand, date ${i + 1}`} value={s.when} maxLength={16} placeholder={EXAMPLES[i]?.[0]} onChangeText={(when) => date(i, { when })} style={{ width: 96 }} />
            <Field label={`Titre, date ${i + 1}`} value={s.title} maxLength={40} placeholder={EXAMPLES[i]?.[1]} onChangeText={(title) => date(i, { title })} style={{ flex: 1, minWidth: 0 }} />
            {story.length > 1 && <Press label={`Enlever la date ${i + 1}`} onPress={() => setStory(story.filter((_, k) => k !== i))} style={styles.remove}><Icon name="close" size={20} color={colors.sortie} /></Press>}
          </View>
          <Field label={`Une phrase, date ${i + 1}`} value={s.text ?? ''} maxLength={160} multiline placeholder="Une phrase, si tu veux" onChangeText={(text) => date(i, { text })} style={{ height: 76, paddingTop: 12, textAlignVertical: 'top' }} />
        </View>
      ))}
      {story.length < MAX_DATES && (
        <Press label="Ajouter une date" onPress={() => setStory([...story, EMPTY])} style={styles.more}><Icon name="plus" size={20} weight={2.2} /><Txt size={15} weight={600} color={colors.petrole}>Ajouter une date</Txt></Press>
      )}

      <Heading size={22} line={30} style={styles.head}>Tenue conseillée</Heading>
      {dress.map((d, i) => (
        <View key={d.name} style={styles.card}>
          <Txt weight={600} color={colors.petrole}>{d.name}</Txt>
          <View style={styles.cloths}>
            {[...CLOTHS, ...d.colors.filter((c) => !CLOTHS.some(([v]) => v === c)).map((c) => [c, 'Autre couleur'] as const)].map(([value, name]) => {
              const on = d.colors.includes(value);
              return (
                <Press key={value} label={`${name}, ${d.name.toLowerCase()}`} accessibilityState={{ selected: on }} onPress={() => pick(i, value)} style={[styles.cloth, on && { borderColor: colors.petrole }]}>
                  <View style={[styles.dye, { backgroundColor: value }]}>{on && <Icon name="check" size={18} weight={3} color={['#f3e6c8', '#ffffff', '#d9b062'].includes(value) ? colors.abysse : colors.blanc} />}</View>
                </Press>
              );
            })}
          </View>
          <Field label={`Conseil pour ${d.name.toLowerCase()}`} value={d.text} maxLength={60} placeholder={i ? 'Boubou ou costume clair' : 'Bazin ou robe longue'} onChangeText={(text) => outfit(i, { text })} />
        </View>
      ))}
      {error ? <ErrorText>{error}</ErrorText> : null}
      <PrimaryButton icon="check" disabled={busy} onPress={() => void save()} style={{ marginTop: 18 }}>{busy ? 'Enregistrement…' : 'Enregistrer'}</PrimaryButton>
    </>
  );
}

const Field = ({ label, style, ...rest }: TextInputProps & { label: string }) => (
  <TextInput accessibilityLabel={label} placeholderTextColor={colors.grisClair} maxFontSizeMultiplier={1.3} {...rest} style={[styles.field, style]} />
);

const styles = StyleSheet.create({
  head: { marginTop: 22, marginBottom: 10 },
  card: { gap: 10, marginBottom: 10, padding: 14, borderRadius: 20, backgroundColor: colors.blanc },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  field: { height: 48, paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.sable, borderRadius: 14, backgroundColor: colors.blanc, fontFamily: fonts[400], fontSize: 16, color: colors.abysse },
  remove: { width: 44, height: 44, marginRight: -8, alignItems: 'center', justifyContent: 'center' },
  more: { flexDirection: 'row', gap: 8, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sable },
  cloths: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, marginHorizontal: -4 },
  cloth: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  dye: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: '#0002', alignItems: 'center', justifyContent: 'center' },
});
