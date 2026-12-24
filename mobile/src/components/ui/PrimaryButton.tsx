import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = { icon: IconName; children: string; onPress: () => void; disabled?: boolean; style?: StyleProp<ViewStyle>; tone?: keyof typeof TONES };

const TONES = { abricot: { back: colors.abricot, ink: colors.blanc }, petrole: { back: colors.petrole, ink: colors.blanc }, blanc: { back: colors.blanc, ink: colors.petrole } };

export const PrimaryButton = ({ icon, children, onPress, disabled, style, tone = 'abricot' }: Props) => (
  <Press label={children} onPress={onPress} disabled={disabled} style={[styles.button, { backgroundColor: TONES[tone].back }, disabled && { opacity: 0.5 }, style]}>
    <View style={styles.icon}><Icon name={icon} weight={2.2} color={TONES[tone].ink} /></View>
    <Txt size={17} weight={600} color={TONES[tone].ink}>{children}</Txt>
  </Press>
);

const styles = StyleSheet.create({
  button: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  icon: { position: 'absolute', left: 20 },
});
