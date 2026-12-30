import { Eye, EyeOff, LockKeyhole, type LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useTranslation } from '@/contexts/language-context';
import { colors, fonts } from '@/theme';
import { IconButton } from './button';

type InputProps = Omit<TextInputProps, 'style'> & {
  icon?: LucideIcon;
  invalid?: boolean;
  trailing?: ReactNode;
};

export function Input({ icon: Icon, invalid, trailing, onFocus, onBlur, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        focused && { borderColor: colors.primary },
        invalid && { borderColor: colors.invalid, backgroundColor: colors.invalidBackground },
      ]}
    >
      {Icon ? <Icon size={18} color={colors.mutedForeground} /> : null}
      <TextInput
        placeholderTextColor={colors.mutedForeground}
        style={styles.input}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        {...props}
      />
      {trailing}
    </View>
  );
}

export function PasswordInput(props: Omit<InputProps, 'icon' | 'trailing' | 'secureTextEntry'>) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  return (
    <Input
      icon={LockKeyhole}
      placeholder="••••••••"
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={
        <IconButton
          icon={visible ? EyeOff : Eye}
          size={18}
          color={colors.mutedForeground}
          accessibilityLabel={t(visible ? 'Hide password' : 'Show password')}
          onPress={() => setVisible((current) => !current)}
          style={styles.trailingButton}
        />
      }
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.foreground,
  },
  trailingButton: { marginRight: -8 },
});
