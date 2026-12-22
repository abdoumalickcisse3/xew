import { type Href, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { CountdownPill, EventLink, EventThumb } from '@/components/event/EventCard';
import { Icon } from '@/components/ui/Icon';
import { LoadError } from '@/components/ui/LoadError';
import { Logo } from '@/components/ui/Logo';
import { Press } from '@/components/ui/Press';
import { Screen } from '@/components/ui/Screen';
import { Heading, Txt } from '@/components/ui/Txt';
import { VoiceButton } from '@/components/assistant/VoiceButton';
import { getEvents } from '@/api';
import { todayInDakar } from '@/lib/dates';
import { EVENT_TYPES } from '@/event/event-types';
import { sortByDate, toCard } from '@/event/events';
import { useSession } from '@/auth/session';
import { useLoad } from '@/hooks/useLoad';
import { colors } from '@/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { user, language, refresh } = useSession();
  const { data: events, error, reload } = useLoad(useCallback(async () => (await Promise.all([getEvents(), refresh()]))[0], [refresh]));
  const today = todayInDakar();
  const next = sortByDate(events ?? []).map((e) => toCard(e, today)).find((e) => !e.past);
  const name = user?.displayName;

  return (
    <Screen>
      <View style={styles.header}>
        <Logo size={36} />
        <Txt title size={26} line={36} color={colors.petrole} style={{ flex: 1 }}>xew</Txt>
        <Press label="Mon profil" onPress={() => router.navigate('/profil')} style={styles.avatar}>
          {name ? <Txt size={15} weight={600} color={colors.petrole}>{name.charAt(0).toUpperCase()}</Txt> : <Icon name="user" size={20} />}
        </Press>
      </View>
      <Heading size={30} line={42} style={{ marginTop: 26 }}>Salaam{name ? `, ${name.split(' ')[0]}` : ''}</Heading>
      <Txt>Quel est ton prochain grand jour ?</Txt>
      <Press label="Appuie et parle, en wolof ou en français" onPress={() => router.push('/creer')} style={styles.talk}>
        <View style={styles.mic}><Icon name="mic" size={48} weight={2.2} color={colors.blanc} /></View>
        <View style={{ flex: 1 }}>
          <Txt title size={22} line={31} color={colors.lin}>Appuie et parle</Txt>
          <Txt size={13} line={18} color={colors.sable}>En wolof ou en français. L’IA crée ton invitation et tes affiches.</Txt>
          <View style={styles.languages}><Txt size={11} line={14} weight={500} color={colors.abricotClair}>Wolof · Français</Txt></View>
        </View>
      </Press>
      <Heading2>Choisis ton événement</Heading2>
      <View style={styles.tiles}>
        {EVENT_TYPES.map((t) => (
          <View key={t.slug} style={styles.tile}>
            <Press label={t.name} onPress={() => router.push(`/creer?type=${t.slug}` as Href)} style={styles.tilePress}>
              <View style={styles.tileIcon}><Icon name={t.icon} /></View>
              <Txt size={15} weight={600} color={colors.petrole}>{t.name}</Txt>
            </Press>
            <VoiceButton clip={t.clip} language={language} label={`Écouter : ${t.name}`} place={styles.tileVoicePlace} style={styles.tileVoice}><Icon name="speaker" size={20} color={colors.abricot} /></VoiceButton>
          </View>
        ))}
      </View>
      {error && <LoadError message={error} onRetry={reload} />}
      {next && (
        <>
          <Heading2>Mes événements</Heading2>
          <EventLink event={next} style={styles.next}>
            <EventThumb event={next} small />
            <View style={{ flex: 1 }}>
              <Txt size={15} weight={600} numberOfLines={1}>{next.title}</Txt>
              <Txt size={12} color={colors.gris} style={{ marginTop: 3 }}>{next.summary}</Txt>
            </View>
            <CountdownPill event={next} large />
          </EventLink>
        </>
      )}
    </Screen>
  );
}

const Heading2 = ({ children }: { children: string }) => (
  <Txt accessibilityRole="header" size={16} weight={600} color={colors.petrole} style={{ marginTop: 20, marginBottom: 10 }}>{children}</Txt>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.sable, alignItems: 'center', justifyContent: 'center' },
  talk: { flexDirection: 'row', alignItems: 'center', gap: 18, minHeight: 168, marginTop: 20, paddingVertical: 16, paddingLeft: 24, paddingRight: 20, borderRadius: 28, backgroundColor: colors.petrole },
  mic: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.abricot, alignItems: 'center', justifyContent: 'center' },
  languages: { alignSelf: 'flex-start', marginTop: 22, paddingVertical: 6, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.abricotClair, borderRadius: 14 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 10 },
  tile: { flexBasis: '48%', flexGrow: 1, height: 86, borderRadius: 22, backgroundColor: colors.blanc },
  tilePress: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 22 },
  tileIcon: { width: 40, height: 40, marginBottom: 6, borderRadius: 20, backgroundColor: colors.lin, alignItems: 'center', justifyContent: 'center' },
  tileVoicePlace: { position: 'absolute', right: 2, top: 2 },
  tileVoice: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  next: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 8, paddingLeft: 10, paddingRight: 12, borderRadius: 18, backgroundColor: colors.blanc },
});
