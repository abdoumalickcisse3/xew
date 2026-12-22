import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { Language } from '@/api';
import { Breathing } from '@/components/ui/Breathing';
import { Press } from '@/components/ui/Press';
import { type Clip, useVoice } from '@/assistant/voice';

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
