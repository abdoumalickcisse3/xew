import { type Href, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Linking, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { WEB_URL } from '@/config/urls';
import type { EventCard } from '@/event/events';
import { colors } from '@/theme';
import { Press } from '@/components/ui/Press';
import { Txt } from '@/components/ui/Txt';

const THUMBS = {
  WEDDING: { back: '#fbf7ee', ink: '#8a6a35' },
  BAPTISM: { back: '#eff5ee', ink: '#2e6b4f' },
  BIRTHDAY: { back: '#16161a', ink: '#d4b26a' },
  OTHER: { back: '#fbf7ee', ink: '#8a6a35' },
};

/** Une fête en ligne ouvre son invitation, un brouillon reprend la conversation. */
export function EventLink({ event, style, children }: { event: EventCard; style: StyleProp<ViewStyle>; children: ReactNode }) {
  const router = useRouter();
  const open = () => (event.published ? Linking.openURL(`${WEB_URL}/i/${event.slug}`) : router.push(`/creer?fete=${event.id}` as Href));
  return <Press accessibilityRole="link" onPress={open} style={style}>{children}</Press>;
}

export function EventThumb({ event, small }: { event: EventCard; small?: boolean }) {
  const { back, ink } = THUMBS[event.type];
  return (
    <View style={[styles.thumb, small && styles.small, { backgroundColor: back, borderColor: ink }]}>
      <Txt title size={small ? 14 : 22} color={ink}>{event.initials}</Txt>
    </View>
  );
}

export function CountdownPill({ event, large }: { event: EventCard; large?: boolean }) {
  const text = event.published ? event.countdown : 'Brouillon';
  if (!text) return null;
  return (
    <View style={[styles.pill, !event.published && { backgroundColor: colors.sable }, large && { paddingHorizontal: 12 }]}>
      <Txt size={large ? 13 : 12} line={large ? 28 : 24} weight={600} color={event.published ? colors.blanc : colors.petrole}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: { width: 72, height: 72, borderWidth: 1.2, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  small: { width: 48, height: 48, borderRadius: 12 },
  pill: { paddingHorizontal: 15, borderRadius: 14, backgroundColor: colors.abricot },
});
