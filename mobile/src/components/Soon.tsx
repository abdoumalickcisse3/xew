import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Icon } from './Icon';
import { Heading, Txt } from './Txt';

/** Provisoire : tient la place des écrans de la maquette qui ne sont pas encore codés. */
export const Soon = () => (
  <View style={{ alignItems: 'center' }}>
    <View style={styles.mic}><Icon name="mic" size={48} weight={2.2} color={colors.blanc} /></View>
    <Heading>Bientôt</Heading>
    <Txt color={colors.gris} style={{ textAlign: 'center' }}>Cette partie de Xew arrive très vite.</Txt>
  </View>
);

const styles = StyleSheet.create({
  mic: { width: 84, height: 84, marginBottom: 20, borderRadius: 42, backgroundColor: colors.abricot, alignItems: 'center', justifyContent: 'center' },
});
