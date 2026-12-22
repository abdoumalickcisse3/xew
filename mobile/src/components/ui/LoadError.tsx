import { View } from 'react-native';
import { colors } from '@/theme';
import { Press } from './Press';
import { Txt } from './Txt';

export const LoadError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <View accessibilityRole="alert" style={{ marginTop: 16, padding: 16, gap: 8, borderRadius: 18, backgroundColor: colors.sable }}>
    <Txt size={14} line={20}>{message}</Txt>
    <Press onPress={onRetry} style={{ paddingVertical: 4 }}><Txt size={15} weight={600} color={colors.petrole}>Réessayer</Txt></Press>
  </View>
);
