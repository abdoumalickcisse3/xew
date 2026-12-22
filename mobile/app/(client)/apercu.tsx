import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Linking, Share, StyleSheet, View } from 'react-native';
import { ErrorText } from '@/components/ui/ErrorText';
import { Icon } from '@/components/ui/Icon';
import { LoadError } from '@/components/ui/LoadError';
import { Press } from '@/components/ui/Press';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { SiteCard } from '@/components/event/SiteCard';
import { Heading, Txt } from '@/components/ui/Txt';
import { type EventResponse, getEvents, getPreview, messageOf, publish } from '@/api';
import { WEB_URL } from '@/config/urls';
import { todayInDakar } from '@/lib/dates';
import { toCard } from '@/event/events';
import { comingSoon, fileUrl, imageUrl, isFile, type Piece, previewUrl } from '@/event/preview';
import { useLoad } from '@/hooks/useLoad';
import { colors } from '@/theme';

const TABS: Partial<Record<Piece, string>> = { SITE: 'Site', STORY: 'Story', PRINT: 'Imprimée', VIDEO: 'Vidéo', GUEST_PDF: 'PDF' };
const SHAPES = { STORY: 1080 / 1920, PRINT: 1748 / 2480, VIDEO: 1080 / 1920, GUEST_PDF: 1080 / 1920 };
const SEND = { STORY: 'Envoyer mon affiche', PRINT: 'Envoyer mon affiche', VIDEO: 'Envoyer ma vidéo', GUEST_PDF: 'Envoyer mon invitation' };
const TYPES = { WEDDING: 'Mariage', BAPTISM: 'Baptême', BIRTHDAY: 'Anniversaire', OTHER: 'Fête' };

/** Écran « Aperçu » du prototype : tout voir, puis mettre en ligne ou changer à la voix. */
export default function PreviewScreen() {
  const router = useRouter();
  const { fete, v } = useLocalSearchParams<{ fete: string; v?: string }>();
  const [opened] = useState(() => String(Date.now()));
  const [tab, setTab] = useState<Piece>();
  const [online, setOnline] = useState<EventResponse>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [all, preview] = await Promise.all([getEvents(), getPreview(fete)]);
    const event = all.find((e) => e.id === fete);
    if (!event) throw new Error('Fête introuvable');
    return { event, preview };
  }, [fete]);
  const { data, error: missed, reload } = useLoad(load);
  const back = () => router.dismissTo(`/creer?fete=${fete}` as Href);

  const event = online ?? data?.event;
  const preview = data?.preview;
  const site = preview?.ready.includes('SITE') ?? false;
  // Sans site, c'est un fichier que le client envoie : son affiche, ou sa vidéo s'il n'a qu'elle.
  const file = preview?.ready.find(isFile);
  const shown = tab ?? preview?.ready[0];
  const published = event?.status === 'PUBLISHED';
  const version = v ?? opened;

  const open = (url: string) => void Linking.openURL(url).catch(() => setError('Je n’arrive pas à ouvrir le navigateur.'));
  const share = () => {
    if (!preview || !event) return;
    // Avant la mise en ligne, c'est l'aperçu qui part : un proche peut donner son avis.
    const url = !site ? file && fileUrl(preview.token, file, version) : published ? `${WEB_URL}/i/${event.slug}` : previewUrl(preview.token);
    if (!url) return;
    Share.share({ message: `${published || !site ? 'Vous êtes invités !' : 'Regarde mon invitation et dis-moi ce que tu en penses :'} ${url}` }).catch(() => {});
  };
  const goOnline = async () => {
    setBusy(true);
    setError('');
    try {
      setOnline(await publish(fete));
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  const soon = comingSoon(preview?.later ?? []);
  return (
    <Screen top={14} style={{ paddingHorizontal: 20 }}>
      <View style={styles.header}>
        <Press label="Retour" onPress={back} style={styles.back}><Icon name="back" size={26} weight={2.2} /></Press>
        <View style={{ flex: 1 }}>
          <Heading size={20} line={26}>Ton invitation</Heading>
          {event && <Txt size={12} color={colors.gris} numberOfLines={1}>{`${TYPES[event.details.type ?? 'OTHER']} · ${toCard(event, todayInDakar()).title}`}</Txt>}
        </View>
        {preview && <Press label="Partager" onPress={share} hitSlop={4} style={styles.share}><Icon name="share" size={20} /></Press>}
      </View>

      {!data && !missed && <ActivityIndicator color={colors.petrole} style={{ marginTop: 120 }} />}
      {missed && !data && <LoadError message={missed} onRetry={reload} />}
      {preview && event && (
        <>
          <View style={styles.tabs}>
            {preview.ready.map((piece) => (
              <Press key={piece} accessibilityRole="tab" label={TABS[piece]} accessibilityState={{ selected: piece === shown }} hitSlop={3} onPress={() => setTab(piece)} style={[styles.tab, piece === shown && { backgroundColor: colors.petrole }]}>
                <Txt size={14} weight={500} color={piece === shown ? colors.blanc : colors.petrole}>{TABS[piece]}</Txt>
              </Press>
            ))}
          </View>
          {shown === 'SITE' && <SiteCard details={event.details} onOpen={() => open(published ? `${WEB_URL}/i/${event.slug}` : previewUrl(preview.token))} />}
          {isFile(shown) && (
            <Press key={shown} label={shown === 'VIDEO' ? 'Lire la vidéo' : `${TABS[shown]} : ouvrir en grand`} onPress={() => open(fileUrl(preview.token, shown, version))} style={[styles.poster, { aspectRatio: SHAPES[shown] }]}>
              <ActivityIndicator color={colors.petrole} style={StyleSheet.absoluteFill} />
              <Image source={{ uri: imageUrl(preview.token, shown, version) }} resizeMode="cover" onError={() => setError('L’image ne s’affiche pas. Vérifie ta connexion.')} style={StyleSheet.absoluteFill} />
              {shown === 'VIDEO' && <View style={styles.play}><Icon name="play" size={44} color={colors.blanc} /></View>}
            </Press>
          )}
          <Txt size={13} line={18} color={colors.gris} style={styles.note}>{`${shown === 'VIDEO' ? 'Touche l’image pour lire la vidéo.' : 'Touche l’image pour la voir en grand.'}${soon ? ` ${soon}` : ''}`}</Txt>

          {published && <View accessibilityLiveRegion="polite" style={styles.online}><Icon name="check" size={18} weight={2.6} color={colors.vert} /><Txt size={15} weight={600} color={colors.petrole}>Ton invitation est en ligne.</Txt></View>}
          {error ? <ErrorText>{error}</ErrorText> : null}
          <View style={{ gap: 12 }}>
            {site && !published
              ? <PrimaryButton icon="send" disabled={busy} onPress={() => void goOnline()}>Publier mon invitation</PrimaryButton>
              : <PrimaryButton icon="send" onPress={share}>{site ? 'Envoyer à mes invités' : SEND[file ?? 'STORY']}</PrimaryButton>}
            <Press label="Modifier à la voix" disabled={busy} onPress={back} style={styles.change}>
              <View style={styles.changeIcon}><Icon name="mic" /></View><Txt size={17} weight={600} color={colors.petrole}>Modifier à la voix</Txt>
            </Press>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginLeft: -10 },
  back: { width: 44, height: 44, marginRight: 2, alignItems: 'center', justifyContent: 'center' },
  share: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', gap: 8, marginVertical: 16 },
  tab: { flex: 1, maxWidth: 160, height: 38, borderRadius: 19, backgroundColor: colors.blanc, alignItems: 'center', justifyContent: 'center' },
  poster: { height: 480, maxWidth: '100%', alignSelf: 'center', borderRadius: 22, overflow: 'hidden', backgroundColor: colors.sable },
  play: { position: 'absolute', top: '50%', left: '50%', width: 76, height: 76, margin: -38, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: `${colors.petrole}d9` },
  note: { marginTop: 12, marginBottom: 16, textAlign: 'center' },
  online: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 },
  change: { height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: colors.petrole, alignItems: 'center', justifyContent: 'center' },
  changeIcon: { position: 'absolute', left: 20 },
});
