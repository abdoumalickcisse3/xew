import type { ComponentProps } from 'react';
import type { Tabs } from 'expo-router/js-tabs';
import { type Href, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, { icon: IconName; name: string }> = {
  accueil: { icon: 'home', name: 'Accueil' },
  evenements: { icon: 'cal', name: 'Événements' },
  albums: { icon: 'image', name: 'Albums' },
  profil: { icon: 'user', name: 'Profil' },
};

export function TabBar({ state }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // L'espace d'une fête s'ouvre depuis « Événements », et garde la barre.
  const active = state.routes[state.index]?.name.replace('espace', 'evenements');
  const item = (route: string) => {
    const { icon, name } = TABS[route]!;
    const color = route === active ? colors.petrole : colors.grisClair;
    return (
      <Press key={route} accessibilityRole="tab" label={name} accessibilityState={{ selected: route === active }} onPress={() => router.navigate(`/${route}` as Href)} style={styles.item}>
        <Icon name={icon} color={color} />
        <Txt size={11} line={14} weight={500} color={color}>{name}</Txt>
      </Press>
    );
  };
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { height: 80 + insets.bottom }]}>
      {item('accueil')}
      {item('evenements')}
      <View style={styles.item}>
        <Press label="Parler à Xew" onPress={() => router.push('/creer')} style={styles.mic}><Icon name="mic" size={26} weight={2.2} color={colors.blanc} /></Press>
      </View>
      {item('albums')}
      {item('profil')}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 16, backgroundColor: colors.blanc },
  item: { flex: 1, alignItems: 'center', gap: 4 },
  mic: { width: 56, height: 56, marginTop: -34, borderRadius: 28, backgroundColor: colors.abricot, alignItems: 'center', justifyContent: 'center' },
});
