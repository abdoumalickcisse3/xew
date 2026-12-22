import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { Linking, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getEvent } from '@/api';
import { Icon } from '@/components/ui/Icon';
import { LoadError } from '@/components/ui/LoadError';
import { Press } from '@/components/ui/Press';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Txt } from '@/components/ui/Txt';
import { invitationUrl, whatsappUrl } from '@/event/preview';
import { useLoad } from '@/hooks/useLoad';
import { colors } from '@/theme';

/** Écran « Succès » du prototype : l'invitation est en ligne, il reste à la partager. */
export default function OnlineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { fete } = useLocalSearchParams<{ fete: string }>();
  const { data: event, error: missed, reload } = useLoad(useCallback(() => getEvent(fete), [fete]));
  const [error, setError] = useState('');
  const url = event && invitationUrl(event.slug);
  const message = `Vous êtes invités ! ${url}`;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 80, paddingBottom: insets.bottom + 32 }]}>
      <StatusBar style="light" />
      <View style={styles.mark}><Icon name="check" size={64} weight={2.6} color={colors.blanc} /></View>
      <Txt accessibilityRole="header" title size={28} line={38} color={colors.lin} style={styles.title}>Invitation bi pare na !</Txt>
      <Txt size={15} line={21} color={colors.sable} style={styles.text}>Ton invitation est en ligne. Partage-la à tes invités.</Txt>
      {missed && !event && <View style={{ alignSelf: 'stretch' }}><LoadError message={missed} onRetry={reload} /></View>}
      {url && (
        <View style={styles.actions}>
          <Press label="Partager le lien de l’invitation" onPress={() => void Share.share({ message }).catch(() => {})} style={styles.link}>
            <Icon name="link" size={22} color={colors.abricotClair} />
            <Txt weight={500} color={colors.lin} numberOfLines={1} style={{ flex: 1 }}>{url.replace(/^https?:\/\//, '')}</Txt>
            <Txt size={13} weight={500} color={colors.abricotClair}>Partager</Txt>
          </Press>
          <PrimaryButton icon="whatsapp" onPress={() => void Linking.openURL(whatsappUrl(message)).catch(() => setError('Je n’arrive pas à ouvrir WhatsApp.'))} style={{ marginTop: 12 }}>Envoyer sur WhatsApp</PrimaryButton>
          <PrimaryButton icon="download" tone="blanc" onPress={() => router.push(`/apercu?fete=${fete}` as Href)}>Voir mes affiches</PrimaryButton>
          {error ? <Txt accessibilityRole="alert" size={14} color={colors.abricotClair} style={styles.text}>{error}</Txt> : null}
        </View>
      )}
      <PrimaryButton icon="next" tone="blanc" onPress={() => router.dismissTo(`/espace?fete=${fete}` as Href)} style={styles.last}>Aller à mon événement</PrimaryButton>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.petrole },
  content: { flexGrow: 1, width: '100%', maxWidth: 430, alignSelf: 'center', alignItems: 'center', paddingHorizontal: 20 },
  mark: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.abricot, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 30, textAlign: 'center' },
  text: { maxWidth: 300, marginTop: 6, textAlign: 'center' },
  actions: { alignSelf: 'stretch', gap: 12, marginTop: 26 },
  link: { height: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.abysse },
  last: { alignSelf: 'stretch', marginTop: 'auto' },
});
