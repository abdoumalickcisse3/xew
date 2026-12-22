import { type Href, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { Press } from './Press';
import { Heading } from './Txt';

export function BackHeader({ to, title }: { to: Href; title: string }) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <Press label="Retour" onPress={() => router.dismissTo(to)} style={styles.back}><Icon name="back" size={26} weight={2.2} /></Press>
      <Heading size={20} line={28}>{title}</Heading>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', height: 28, marginLeft: -14 },
  back: { width: 44, height: 44, marginRight: 4, alignItems: 'center', justifyContent: 'center' },
});
