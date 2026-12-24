import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addMemory, type EventResponse, getEvents, getMemories, type MemoryPhoto, photoUrl, removeMemory } from '@/api';
import { EventThumb } from '@/components/event/EventCard';
import { PhotoViewer } from '@/components/event/PhotoViewer';
import { ErrorText } from '@/components/ui/ErrorText';
import { Icon } from '@/components/ui/Icon';
import { LoadError } from '@/components/ui/LoadError';
import { Press } from '@/components/ui/Press';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { Heading, Txt } from '@/components/ui/Txt';
import { sortByDate, toCard } from '@/event/events';
import { MAX_MEMORIES, type Moment, momentOf, MOMENTS, photoCount } from '@/event/memories';
import { invitationUrl } from '@/event/preview';
import { useLoad } from '@/hooks/useLoad';
import { usePhotoSender } from '@/hooks/usePhotoSender';
import { todayInDakar } from '@/lib/dates';
import { colors } from '@/theme';

/** Écran « Album » du prototype. Sans fête choisie, il ouvre la seule qui a un album, ou demande laquelle. */
export default function AlbumsScreen() {
  const router = useRouter();
  const { fete } = useLocalSearchParams<{ fete?: string }>();
  const { data: events, error, reload } = useLoad(getEvents);
  if (!events) return <Screen><Heading>Album</Heading>{error ? <LoadError message={error} onRetry={reload} /> : <ActivityIndicator color={colors.petrole} style={{ marginTop: 120 }} />}</Screen>;

  const albums = sortByDate(events.filter((e) => e.paidXof != null && e.details.memories?.length));
  const event = fete ? events.find((e) => e.id === fete) : albums.length === 1 ? albums[0] : undefined;
  if (event && albums.includes(event)) return <Album key={event.id} event={event} />;
  if (event || !albums.length) {
    return (
      <Screen>
        <Heading>Album</Heading>
        <View style={styles.none}>
          <Icon name="image" size={48} color={colors.abricot} />
          <Txt line={23} color={colors.gris} style={styles.center}>L’album garde tes photos d’avant, de pendant et d’après la fête. Il vient avec la formule « site et souvenirs ».</Txt>
          {event ? <Txt size={14} line={20} color={colors.gris} style={styles.center}>Pour l’ajouter à cette fête, écris à l’équipe Xew.</Txt> : null}
        </View>
      </Screen>
    );
  }
  return (
    <Screen>
      <Heading>Albums</Heading>
      {albums.map((e) => {
        const card = toCard(e, todayInDakar());
        return (
          <Press key={e.id} label={`Album : ${card.title}`} onPress={() => router.setParams({ fete: e.id })} style={styles.event}>
            <EventThumb event={card} small />
            <View style={{ flex: 1 }}><Txt weight={600}>{card.title}</Txt><Txt size={12} color={colors.gris} style={{ marginTop: 3 }}>{card.summary}</Txt></View>
            <Icon name="next" size={20} />
          </Press>
        );
      })}
    </Screen>
  );
}

type Cell = MemoryPhoto | { id: string; waiting: string };

function Album({ event }: { event: EventResponse }) {
  const insets = useSafeAreaInsets();
  // Les photos d'invités à regarder ont leur propre écran, elles n'entrent dans l'album qu'une fois gardées.
  const { data: photos, error: missed, reload } = useLoad(useCallback(async () => (await getMemories(event.id)).filter((p) => p.approved), [event.id]));
  const [filter, setFilter] = useState<Moment>();
  const [open, setOpen] = useState<string>();
  const target = filter ?? momentOf(event.details, todayInDakar());
  const { waiting, error, setError, pick } = usePhotoSender({
    room: MAX_MEMORIES - (photos?.length ?? 0),
    send: (photo) => addMemory(event.id, target, photo),
    onDone: () => void reload(),
  });
  const shown = (photos ?? []).filter((p) => !filter || p.moment === filter);
  const cells: Cell[] = [...shown, ...waiting.map((uri, i) => ({ id: `envoi-${i}-${uri}`, waiting: uri }))];
  const busy = waiting.length > 0;
  const full = (photos?.length ?? 0) >= MAX_MEMORIES;
  const name = MOMENTS.find(([m]) => m === target)![1];

  const remove = async (id: string) => {
    setError('');
    await removeMemory(event.id, id);
    setOpen(undefined);
    reload();
  };
  const chip = (label: string, value?: Moment) => (
    <Press key={label} accessibilityRole="tab" label={label} disabled={busy} accessibilityState={{ selected: filter === value }} onPress={() => setFilter(value)} style={[styles.chip, filter === value && { backgroundColor: colors.petrole }]}>
      <Txt size={14} weight={500} color={filter === value ? colors.blanc : colors.petrole}>{label}</Txt>
    </Press>
  );
  return (
    <View style={styles.screen}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 14 }]}
        columnWrapperStyle={{ gap: 8 }}
        numColumns={3}
        data={cells}
        keyExtractor={(c) => c.id}
        ListHeaderComponent={
          <>
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <Heading size={26} line={34}>Album</Heading>
                <Txt size={13} color={colors.gris} numberOfLines={1}>{[toCard(event, todayInDakar()).title, photos && photoCount(photos.length)].filter(Boolean).join(' · ')}</Txt>
              </View>
              {event.status === 'PUBLISHED' && photos && photos.length > 0 && (
                <Press label="Partager l’album" hitSlop={4} onPress={() => void Share.share({ message: `Les photos de la fête : ${invitationUrl(event.slug)}#album` }).catch(() => {})} style={styles.share}><Icon name="share" size={20} /></Press>
              )}
            </View>
            <View style={styles.chips}>{chip('Tout')}{MOMENTS.map(([m, label]) => chip(label, m))}</View>
            {!photos && !missed && <ActivityIndicator color={colors.petrole} style={{ marginTop: 100 }} />}
            {missed && <LoadError message={missed} onRetry={reload} />}
            {photos && !cells.length && <Txt size={15} line={22} color={colors.gris} style={[styles.center, { marginTop: 60 }]}>Pas encore de photo ici. Ajoute les premières : tes invités les verront sur le site.</Txt>}
          </>
        }
        renderItem={({ item, index }) => ('waiting' in item ? (
          <View accessible accessibilityLabel="Photo en cours d’envoi" style={styles.photo}>
            <Image source={{ uri: item.waiting }} style={[styles.image, { opacity: 0.45 }]} />
            {index === shown.length && <ActivityIndicator color={colors.petrole} style={StyleSheet.absoluteFill} />}
          </View>
        ) : (
          <Press label={`Photo ${index + 1}`} onPress={() => setOpen(item.id)} style={styles.photo}><Image source={{ uri: photoUrl(item.id, true) }} style={styles.image} /></Press>
        ))}
      />
      {photos && (
        <View style={styles.foot}>
          {error ? <ErrorText>{error}</ErrorText> : null}
          <PrimaryButton icon="plus" tone="petrole" disabled={busy || full} onPress={() => void pick()}>{busy ? `Encore ${photoCount(waiting.length)}` : 'Ajouter des photos'}</PrimaryButton>
          <Txt size={12} line={17} color={colors.gris} style={[styles.center, { marginTop: 8 }]}>{full ? `L’album est plein : ${MAX_MEMORIES} photos.` : `Elles iront dans « ${name} ». Tes invités les verront sur le site.`}</Txt>
        </View>
      )}
      <PhotoViewer photos={shown} open={open} onOpen={setOpen} onRemove={remove} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lin },
  content: { flexGrow: 1, gap: 8, width: '100%', maxWidth: 430, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  center: { textAlign: 'center' },
  none: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingBottom: 60 },
  event: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, marginTop: 12, padding: 10, paddingRight: 14, borderRadius: 18, backgroundColor: colors.blanc },
  head: { flexDirection: 'row', alignItems: 'center' },
  share: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 6 },
  chip: { flex: 1, height: 38, borderRadius: 19, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  // Un tiers, même quand la dernière ligne n'est pas pleine.
  photo: { flexGrow: 0, flexShrink: 1, flexBasis: '31.6%', aspectRatio: 1, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.sable },
  image: { width: '100%', height: '100%' },
  foot: { width: '100%', maxWidth: 430, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 26 },
});
