import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; label?: string };

/** Tout ce qui se touche : la même réaction partout. */
export function Press({ style, label, accessibilityRole = 'button', disabled, ...rest }: Props) {
  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled), ...rest.accessibilityState }}
      disabled={disabled}
      {...rest}
      style={({ pressed }) => [style, pressed && { opacity: 0.8 }]}
    />
  );
}
