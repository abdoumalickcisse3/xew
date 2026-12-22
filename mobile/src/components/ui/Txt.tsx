import { Text, type TextProps } from 'react-native';
import { colors, fonts } from '@/theme';

type Props = TextProps & { size?: number; line?: number; weight?: 400 | 500 | 600; title?: boolean; color?: string };

/** Tous les textes passent ici : la police de la charte, et un agrandissement limité pour garder la mise en page. */
export function Txt({ size = 16, line = Math.round(size * 1.25), weight = 400, title, color = colors.abysse, style, ...rest }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={1.2}
      {...rest}
      style={[{ fontFamily: title ? fonts.title : fonts[weight], fontSize: size, lineHeight: line, color }, style]}
    />
  );
}

/** Le titre d'un écran, annoncé comme tel par le lecteur d'écran. */
export const Heading = (props: Props) => <Txt accessibilityRole="header" title size={28} line={40} color={colors.petrole} {...props} />;
