import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { colors, fonts } from '@/theme';

const sizes = {
  xs: { fontSize: 12, lineHeight: 16 },
  sm: { fontSize: 14, lineHeight: 20 },
  base: { fontSize: 16, lineHeight: 24 },
  lg: { fontSize: 18, lineHeight: 26 },
  xl: { fontSize: 20, lineHeight: 28 },
  '2xl': { fontSize: 24, lineHeight: 32 },
  '3xl': { fontSize: 30, lineHeight: 36, letterSpacing: -1 },
  '4xl': { fontSize: 36, lineHeight: 42, letterSpacing: -1.2 },
} as const;

export type TextProps = NativeTextProps & {
  size?: keyof typeof sizes;
  weight?: keyof typeof fonts;
  color?: string;
};

export function Text({
  size = 'sm',
  weight = 'regular',
  color = colors.foreground,
  style,
  ...props
}: TextProps) {
  return (
    <NativeText style={[sizes[size], { fontFamily: fonts[weight], color }, style]} {...props} />
  );
}
