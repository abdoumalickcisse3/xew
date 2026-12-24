import { type Href, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, FlatList, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { approveMemory, approveWord, getMemories, getWords, removeMemory, removeWord } from '@/api';
import { type Gift, GuestGift } from '@/components/event/GuestGift';
import { BackHeader } from '@/components/ui/BackHeader';
import { LoadError } from '@/components/ui/LoadError';
import { Txt } from '@/components/ui/Txt';
import { useLoad } from '@/hooks/useLoad';
import { colors } from '@/theme';

const waits = (g: Gift) => !('photo' in g ? g.photo.approved : g.word.approved);

/** Ce que les invités ont envoyé depuis le site. Les mariés gardent ou enlèvent, ce qui attend passe en premier. */
export default function ReceivedScreen() {
  const insets = useSafeAreaInsets();
  const { fete } = useLocalSearchParams<{ fete: string }>();
  const { data, error, reload } = useLoad(useCallback(async () => {
    const [photos, words] = await Promise.all([getMemories(fete), getWords(fete)]);
    const gifts: Gift[] = [...words.map((word) => ({ word })), ...photos.filter((p) => p.guestName).map((photo) => ({ photo }))];
    return [...gifts.filter(waits), ...gifts.filter((g) => !waits(g))];
  }, [fete]));
  const act = (done: Promise<void>) => done.then(() => void reload());
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 24 }]}
      data={data ?? []}
      keyExtractor={(g) => ('photo' in g ? g.photo.id : g.word.id)}
      ListHeaderComponent={
        <>
          <BackHeader to={`/espace?fete=${fete}` as Href} title="De tes invités" />
          <Txt size={14} line={20} color={colors.gris} style={styles.intro}>Garde ce qui te plaît : c’est seulement là que ça paraît sur le site.</Txt>
          {!data && !error && <ActivityIndicator color={colors.petrole} style={{ marginTop: 100 }} />}
          {error && <LoadError message={error} onRetry={reload} />}
          {data?.length === 0 && <Txt size={15} line={22} color={colors.gris} style={styles.empty}>Rien pour l’instant. Le jour de la fête, tes invités envoient leurs photos et leurs mots depuis le site.</Txt>}
        </>
      }
      renderItem={({ item }) => ('photo' in item
        ? <GuestGift gift={item} onKeep={() => act(approveMemory(fete, item.photo.id))} onRemove={() => act(removeMemory(fete, item.photo.id))} />
        : <GuestGift gift={item} onKeep={() => act(approveWord(fete, item.word.id))} onRemove={() => act(removeWord(fete, item.word.id))} />)}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lin },
  content: { flexGrow: 1, width: '100%', maxWidth: 430, alignSelf: 'center', paddingHorizontal: 20 },
  intro: { marginTop: 10, marginBottom: 16 },
  empty: { marginTop: 60, textAlign: 'center' },
});
