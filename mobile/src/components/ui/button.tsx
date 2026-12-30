import type { LucideIcon } from 'lucide-react-native';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors } from '@/theme';
import { Text } from './text';

const variants = {
  default: { background: colors.primary, border: colors.primary, text: colors.primaryForeground },
  outline: { background: colors.background, border: colors.border, text: colors.foreground },
  destructive: { background: colors.accent, border: colors.accent, text: colors.destructive },
} as const;

type ButtonProps = {
  title: string;
  onPress: () => void;
  icon?: LucideIcon;
  variant?: keyof typeof variants;
  size?: 'default' | 'sm';
  disabled?: boolean;
  loading?: boolean;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  title,
  onPress,
  icon: Icon,
  variant = 'default',
  size = 'default',
  disabled = false,
  loading = false,
  selected,
  style,
}: ButtonProps) {
  const palette = variants[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading, selected }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        size === 'sm' && styles.small,
        { backgroundColor: palette.background, borderColor: palette.border },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : Icon ? (
        <Icon size={18} color={palette.text} />
      ) : null}
      <Text weight="medium" color={palette.text} numberOfLines={1} style={styles.title}>
        {title}
      </Text>
    </Pressable>
  );
}

type IconButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  icon: LucideIcon;
  accessibilityLabel: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  icon: Icon,
  size = 20,
  color = colors.foreground,
  disabled,
  style,
  ...props
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      hitSlop={6}
      style={({ pressed }) => [
        styles.iconButton,
        pressed && { backgroundColor: colors.accent },
        disabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      <Icon size={size} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderRadius: 8,
  },
  small: { minHeight: 36, paddingHorizontal: 14 },
  title: { flexShrink: 1 },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
});
