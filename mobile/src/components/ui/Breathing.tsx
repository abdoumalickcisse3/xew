import { type ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

/** Une voix en cours se voit : le bouton respire. */
export function Breathing({ on, period = 1000, style, children }: { on: boolean; period?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!on) return;
    const to = (toValue: number) => Animated.timing(scale, { toValue, duration: period, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([to(1.1), to(1)]));
    loop.start();
    return () => {
      loop.stop();
      scale.setValue(1);
    };
  }, [on, period, scale]);
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}
