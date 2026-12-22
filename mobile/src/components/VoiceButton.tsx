import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { Language } from '@/lib/api';
import { Breathing } from './Breathing';
import { Press } from './Press';
import { type Clip, useVoice } from './voice';

type Props = { clip: Clip; language: Language; label: string; style?: StyleProp<ViewStyle>; place?: StyleProp<ViewStyle>; children: ReactNode };

/** `place` pose le bouton dans l'écran, `style` le dessine. */
export function VoiceButton({ clip, language, label, style, place, children }: Props) {
  const { playing, toggle } = useVoice(clip, language);
  return (
    <Breathing on={playing} style={place}>
      <Press label={label} accessibilityState={{ selected: playing }} onPress={toggle} style={style}>{children}</Press>
    </Breathing>
  );
}
