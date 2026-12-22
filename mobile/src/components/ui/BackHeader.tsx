import { type Href, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { Press } from './Press';
import { colors } from '@/theme';
import { Heading, Txt } from './Txt';

export function BackHeader({ to, title, sub, children }: { to: Href; title: string; sub?: string; children?: ReactNode }) {
  const router = useRouter();
  return (
    <View style={[styles.header, sub !== undefined && { height: 44 }]}>
      <Press label="Retour" onPress={() => router.dismissTo(to)} style={styles.back}><Icon name="back" size={26} weight={2.2} /></Press>
      <View style={{ flex: 1 }}>
        <Heading size={20} line={26}>{title}</Heading>
        {sub !== undefined && <Txt size={12} color={colors.gris} numberOfLines={1}>{sub}</Txt>}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', height: 28, marginLeft: -14 },
  back: { width: 44, height: 44, marginRight: 4, alignItems: 'center', justifyContent: 'center' },
});
