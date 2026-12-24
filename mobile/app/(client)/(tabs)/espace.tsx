import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Linking, StyleSheet, View } from 'react-native';
import { getEvent, getGuestReplies, getMemories, getWords, photoUrl } from '@/api';
import { BackHeader } from '@/components/ui/BackHeader';
import { ErrorText } from '@/components/ui/ErrorText';
import { Icon, type IconName } from '@/components/ui/Icon';
import { LoadError } from '@/components/ui/LoadError';
import { Press } from '@/components/ui/Press';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { toCard } from '@/event/events';
import { photoCount } from '@/event/memories';
import { invitationUrl } from '@/event/preview';
import palettes from '@/event/styles.json';
import { useLoad } from '@/hooks/useLoad';
import { longDate, todayInDakar } from '@/lib/dates';
import { colors } from '@/theme';

/** Écran « Mon événement » du prototype : tout ce qui concerne une fête en ligne. */
export default function EventScreen() {
  const router = useRouter();
  const { fete } = useLocalSearchParams<{ fete: string }>();
  const { data, error: missed, reload } = useLoad(useCallback(async () => {
    const [event, replies, memories, words] = await Promise.all([getEvent(fete), getGuestReplies(fete), getMemories(fete), getWords(fete)]);
    return { event, replies, memories: memories.filter((m) => m.approved), received: [...memories.filter((m) => m.guestName), ...words] };
  }, [fete]));
  const [error, setError] = useState('');
  // Une autre fête a pu être ouverte juste avant : ne jamais montrer ses chiffres ici.
  const shown = data?.event.id === fete ? data : undefined;
  const go = (path: string) => router.push(`/${path}?fete=${fete}` as Href);

  return (
    <Screen top={14} style={{ paddingHorizontal: 20 }}>
      <BackHeader to="/evenements" title="Mon événement" />
      {!shown && !missed && <ActivityIndicator color={colors.petrole} style={{ marginTop: 120 }} />}
      {missed && <LoadError message={missed} onRetry={reload} />}
      {shown && <Space {...shown} go={go} onSite={() => void Linking.openURL(invitationUrl(shown.event.slug)).catch(() => setError('Je n’arrive pas à ouvrir le navigateur.'))} />}
      {error ? <ErrorText>{error}</ErrorText> : null}
    </Screen>
  );
}

type SpaceProps = { event: Awaited<ReturnType<typeof getEvent>>; replies: Awaited<ReturnType<typeof getGuestReplies>>; memories: Awaited<ReturnType<typeof getMemories>>; received: { approved: boolean }[]; go: (path: string) => void; onSite: () => void };

function Space({ event: { details, ...event }, replies, memories, received, go, onSite }: SpaceProps) {
  const card = toCard({ details, ...event }, todayInDakar());
  const p = palettes[details.style ?? 'BISMILLAH_OR'];
  const main = details.moments?.find((m) => m.main);
  const album = Boolean(details.memories?.length);
  const toSee = received.filter((r) => !r.approved).length;
  return (
    <>
      <View style={[styles.card, { backgroundColor: p.back, borderColor: p.frame }]}>
        <View style={[styles.frame, { borderColor: p.frame }]}>
          {details.religion === 'MUSLIM' && <Txt size={11} weight={600} color={p.accent} style={styles.caps}>Bismillah</Txt>}
          <Txt title size={30} line={40} color={p.ink} adjustsFontSizeToFit numberOfLines={2} style={styles.center}>{card.title}</Txt>
          <Txt size={13} line={18} color={p.text} style={styles.center}>{[main?.date && longDate(main.date), main?.place].filter(Boolean).join(' · ')}</Txt>
          <Press accessibilityRole="link" label="Voir le site" onPress={onSite} style={[styles.site, { backgroundColor: p.ink }]}><Txt size={14} weight={600} color={p.onInk}>Voir le site</Txt></Press>
        </View>
      </View>

      <View style={styles.row}>
        <View accessible style={[styles.figure, { backgroundColor: colors.petrole }]}>
          <Txt title size={28} line={34} color={colors.blanc}>{card.past ? 'Fêté' : (card.countdown ?? '…')}</Txt>
          <Txt size={13} color={colors.sable}>{card.past ? 'le grand jour est passé' : card.countdown === 'Jour J' ? 'c’est aujourd’hui' : 'avant le grand jour'}</Txt>
        </View>
        <Press label={`${replies.people} ${replies.people > 1 ? 'invités confirmés' : 'invité confirmé'}`} onPress={() => go('invites')} style={styles.figure}>
          <Txt title size={28} line={34} color={colors.petrole}>{replies.people}</Txt>
          <Txt size={13} color={colors.gris}>{replies.people > 1 ? 'invités confirmés' : 'invité confirmé'}</Txt>
        </Press>
      </View>

      <View style={styles.tiles}>
        <Tile icon="globe" name="Invitation" text="Site + lien WhatsApp" onPress={() => go('en-ligne')} />
        <Tile icon="page" name="Affiches" text="Affiches, vidéo et PDF" onPress={() => go('apercu')} />
        <Tile icon="image" name="Album" text={album ? 'Avant, pendant, après' : 'Pas dans ta formule'} strong={album} onPress={() => go('albums')} />
        <Tile icon="users" name="Invités" text="Réponses et rappels" onPress={() => go('invites')} />
        <Tile icon="heart" name="Histoire et tenue" text="Deux parties de plus sur le site" onPress={() => go('histoire')} />
      </View>

      {album && (
        <>
          <View style={styles.albumHead}>
            <Txt size={15} weight={600} color={colors.petrole} style={{ flex: 1 }}>{`Album · ${photoCount(memories.length)}`}</Txt>
            {memories.length > 0 && <Press label="Voir tout l’album" onPress={() => go('albums')} hitSlop={12}><Txt size={14} weight={500} color={colors.sortie}>Tout voir</Txt></Press>}
          </View>
          <View style={styles.strip}>
            {memories.slice(-4).reverse().map((m) => <Image key={m.id} source={{ uri: photoUrl(m.id, true) }} style={styles.photo} />)}
            <Press label="Ajouter des photos à l’album" onPress={() => go('albums')} style={[styles.photo, styles.add]}><Icon name="plus" size={26} weight={2.2} /></Press>
          </View>
          {received.length > 0 && (
            <Press label={toSee ? `${toSee} à regarder, envoyés par tes invités` : 'Photos et mots de tes invités'} onPress={() => go('recus')} style={[styles.received, toSee > 0 && { backgroundColor: colors.abricot }]}>
              <Icon name="heart" size={22} color={toSee ? colors.blanc : colors.petrole} />
              <View style={{ flex: 1 }}>
                <Txt size={15} weight={600} color={toSee ? colors.blanc : colors.petrole}>Photos et mots de tes invités</Txt>
                <Txt size={13} color={toSee ? colors.blanc : colors.gris}>{toSee ? `${toSee} à regarder` : 'Tout est regardé'}</Txt>
              </View>
              <Icon name="next" size={20} color={toSee ? colors.blanc : colors.petrole} />
            </Press>
          )}
        </>
      )}
    </>
  );
}

const Tile = ({ icon, name, text, strong, onPress }: { icon: IconName; name: string; text: string; strong?: boolean; onPress: () => void }) => (
  <Press label={`${name} : ${text}`} onPress={onPress} style={styles.tile}>
    <View style={styles.tileHead}>
      <View style={[styles.tileIcon, strong && { backgroundColor: colors.abricot }]}><Icon name={icon} size={22} color={strong ? colors.blanc : colors.petrole} /></View>
      <Txt size={15} weight={600} color={colors.petrole}>{name}</Txt>
    </View>
    <Txt size={12} color={colors.gris} numberOfLines={1}>{text}</Txt>
  </Press>
);

const styles = StyleSheet.create({
  card: { marginTop: 14, padding: 13, borderWidth: 1.5, borderRadius: 26 },
  frame: { alignItems: 'center', gap: 6, paddingVertical: 16, paddingHorizontal: 12, borderWidth: 1, borderRadius: 18 },
  caps: { letterSpacing: 1.6, textTransform: 'uppercase' },
  center: { textAlign: 'center' },
  site: { height: 44, marginTop: 6, paddingHorizontal: 34, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  figure: { flex: 1, minHeight: 72, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.blanc },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  tile: { flexBasis: '47%', flexGrow: 1, minHeight: 90, padding: 14, gap: 8, borderRadius: 20, backgroundColor: colors.blanc },
  tileHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tileIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.lin, alignItems: 'center', justifyContent: 'center' },
  albumHead: { flexDirection: 'row', alignItems: 'center', marginTop: 18, marginBottom: 10 },
  strip: { flexDirection: 'row', gap: 8 },
  photo: { flex: 1, maxWidth: 68, height: 58, borderRadius: 14, backgroundColor: colors.sable },
  received: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, marginTop: 12, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.blanc },
  add: { backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
});
