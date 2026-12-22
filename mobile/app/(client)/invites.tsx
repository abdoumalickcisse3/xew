import { type Href, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getEvent, getGuestReplies, type GuestReplies } from '@/api';
import { BackHeader } from '@/components/ui/BackHeader';
import { ErrorText } from '@/components/ui/ErrorText';
import { LoadError } from '@/components/ui/LoadError';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Txt } from '@/components/ui/Txt';
import { toCard } from '@/event/events';
import { invitationUrl, whatsappUrl } from '@/event/preview';
import { useLoad } from '@/hooks/useLoad';
import { todayInDakar } from '@/lib/dates';
import { colors } from '@/theme';

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((n) => n.charAt(0).toUpperCase()).join('');

/** Écran « Invités » du prototype. Les réponses viennent du site : personne n'a de liste à remplir. */
export default function GuestsScreen() {
  const insets = useSafeAreaInsets();
  const { fete } = useLocalSearchParams<{ fete: string }>();
  const { data, error: missed, reload } = useLoad(useCallback(async () => {
    const [event, replies] = await Promise.all([getEvent(fete), getGuestReplies(fete)]);
    return { event, replies };
  }, [fete]));
  const [error, setError] = useState('');
  const card = data && toCard(data.event, todayInDakar());
  const remind = () => {
    if (!data) return;
    const message = `Bonjour ! Pensez à nous dire si vous serez là, c’est ici : ${invitationUrl(data.event.slug)}#reponse`;
    Linking.openURL(whatsappUrl(message)).catch(() => setError('Je n’arrive pas à ouvrir WhatsApp.'));
  };

  const head = (
    <>
      <BackHeader to={`/espace?fete=${fete}` as Href} title="Invités" sub={card?.title ?? ''} />
      {!data && !missed && <ActivityIndicator color={colors.petrole} style={{ marginTop: 120 }} />}
      {missed && <LoadError message={missed} onRetry={reload} />}
      {data && (
        <View style={styles.figures}>
          <Figure value={data.replies.attending} name="Oui" color={colors.vert} />
          <Figure value={data.replies.total - data.replies.attending} name="Non" color={colors.sortie} />
          <Figure value={data.replies.people} name="Personnes" color={colors.petrole} />
        </View>
      )}
      {data?.replies.total === 0 && <Txt size={15} line={21} color={colors.gris} style={styles.empty}>Aucune réponse pour l’instant. Envoie ton invitation : les réponses s’affichent ici.</Txt>}
    </>
  );
  const foot = !data ? undefined : (
    <View style={{ marginTop: 18 }}>
      {!card?.past && <PrimaryButton icon="whatsapp" onPress={remind}>Relancer sur WhatsApp</PrimaryButton>}
      {error ? <ErrorText>{error}</ErrorText> : null}
      <Txt size={12} line={17} color={colors.gris} style={styles.note}>Les réponses arrivent toutes seules depuis le site.</Txt>
    </View>
  );
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 24 }]}
      data={data?.replies.replies ?? []}
      keyExtractor={(r, i) => `${r.createdAt}${i}`}
      ListHeaderComponent={head}
      ListFooterComponent={foot}
      renderItem={({ item }) => <Guest {...item} />}
    />
  );
}

const Figure = ({ value, name, color }: { value: number; name: string; color: string }) => (
  <View accessible accessibilityLabel={`${name} : ${value}`} style={styles.figure}>
    <Txt title size={26} line={34} color={color}>{value}</Txt>
    <Txt size={12} color={colors.gris}>{name}</Txt>
  </View>
);

function Guest({ name, attending, partySize, message }: GuestReplies['replies'][number]) {
  const color = attending ? colors.vert : colors.sortie;
  return (
    <View accessible style={styles.guest}>
      <View style={styles.avatar}><Txt size={13} weight={600} color={colors.petrole}>{initials(name)}</Txt></View>
      <View style={{ flex: 1 }}>
        <Txt weight={500} numberOfLines={1}>{name}</Txt>
        {attending && <Txt size={12} color={colors.gris} style={{ marginTop: 2 }}>{partySize > 1 ? `${partySize} personnes` : '1 personne'}</Txt>}
        {message ? <Txt size={13} line={18} color={colors.gris} style={{ marginTop: 4 }}>« {message} »</Txt> : null}
      </View>
      <View style={[styles.answer, { borderColor: color }]}><Txt size={13} weight={500} color={color}>{attending ? 'Oui' : 'Non'}</Txt></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lin },
  content: { flexGrow: 1, width: '100%', maxWidth: 430, alignSelf: 'center', paddingHorizontal: 20 },
  figures: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 16 },
  figure: { flex: 1, height: 72, borderRadius: 18, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  empty: { marginVertical: 24, textAlign: 'center' },
  guest: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, marginBottom: 8, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.blanc },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.sable, alignItems: 'center', justifyContent: 'center' },
  answer: { height: 26, paddingHorizontal: 13, borderWidth: 1, borderRadius: 13, justifyContent: 'center' },
  note: { marginTop: 10, textAlign: 'center' },
});
