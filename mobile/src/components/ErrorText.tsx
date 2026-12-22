import { View } from 'react-native';
import { colors } from '@/theme';
import { Txt } from './Txt';

/** La place est toujours réservée : l'écran ne saute pas quand un message arrive. */
export const ErrorText = ({ children }: { children?: string }) => (
  <View style={{ minHeight: 28, paddingVertical: 5 }}>
    {children ? <Txt accessibilityRole="alert" size={14} line={18} color={colors.erreur} style={{ textAlign: 'center' }}>{children}</Txt> : null}
  </View>
);
