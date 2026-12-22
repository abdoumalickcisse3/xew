import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CountdownPill, EventLink, EventThumb } from '@/components/event/EventCard';
import { LoadError } from '@/components/ui/LoadError';
import { Press } from '@/components/ui/Press';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { Heading, Txt } from '@/components/ui/Txt';
import { getEvents } from '@/api';
import { todayInDakar } from '@/lib/dates';
import { sortByDate, toCard } from '@/event/events';
import { useLoad } from '@/hooks/useLoad';
import { colors } from '@/theme';

export default function EventsScreen() {
  const router = useRouter();
  const [past, setPast] = useState(false);
  const { data, error, reload } = useLoad(getEvents);
  const today = todayInDakar();
  const events = sortByDate(data ?? []).map((e) => toCard(e, today)).filter((e) => e.past === past);
  if (past) events.reverse();

  const filter = (name: string, value: boolean) => (
    <Press label={name} accessibilityState={{ selected: past === value }} onPress={() => setPast(value)} style={[styles.filter, past === value && { backgroundColor: colors.petrole }]}>
      <Txt size={14} line={36} weight={500} color={past === value ? colors.blanc : colors.petrole}>{name}</Txt>
    </Press>
  );
  return (
    <Screen>
      <Heading>Mes événements</Heading>
      <View style={styles.filters}>{filter('À venir', false)}{filter('Passés', true)}</View>
      {events.map((e) => (
        <EventLink key={e.id} event={e} style={styles.event}>
          <EventThumb event={e} />
          <View style={{ flex: 1 }}>
            <Txt weight={600}>{e.title}</Txt>
            <Txt size={12} color={colors.gris} style={{ marginTop: 3 }}>{e.summary}</Txt>
            <View style={styles.status}>
              <CountdownPill event={e} />
              <Txt size={12} weight={500} color={e.published || e.paid ? colors.vert : colors.abricot} style={{ marginLeft: 'auto' }}>{e.published ? 'En ligne' : e.paid ? 'Payé' : e.toPay ? 'À payer' : 'Continuer'}</Txt>
            </View>
          </View>
        </EventLink>
      ))}
      {error && <LoadError message={error} onRetry={reload} />}
      {data && !events.length && <Txt color={colors.gris} style={styles.empty}>{past ? 'Aucun événement passé.' : 'Aucun événement pour l’instant.'}</Txt>}
      <PrimaryButton icon="plus" onPress={() => router.push('/creer')} style={{ marginTop: 24 }}>Nouvel événement</PrimaryButton>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 4 },
  filter: { width: 92, borderRadius: 18, backgroundColor: colors.blanc, alignItems: 'center' },
  event: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 100, marginTop: 12, paddingVertical: 14, paddingLeft: 14, paddingRight: 16, borderRadius: 22, backgroundColor: colors.blanc },
  status: { flexDirection: 'row', alignItems: 'center', marginTop: 7 },
  empty: { paddingTop: 48, paddingBottom: 24, textAlign: 'center' },
});
