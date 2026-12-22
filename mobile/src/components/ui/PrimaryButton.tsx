import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = { icon: IconName; children: string; onPress: () => void; disabled?: boolean; style?: StyleProp<ViewStyle> };

export const PrimaryButton = ({ icon, children, onPress, disabled, style }: Props) => (
  <Press label={children} onPress={onPress} disabled={disabled} style={[styles.button, disabled && { opacity: 0.5 }, style]}>
    <View style={styles.icon}><Icon name={icon} weight={2.2} color={colors.blanc} /></View>
    <Txt size={17} weight={600} color={colors.blanc}>{children}</Txt>
  </Press>
);

const styles = StyleSheet.create({
  button: { height: 56, borderRadius: 28, backgroundColor: colors.abricot, alignItems: 'center', justifyContent: 'center' },
  icon: { position: 'absolute', left: 20 },
});
