import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet } from 'react-native';
import { colors } from '@/theme';
import { BottomSheet } from './bottom-sheet';
import { Text } from './text';

type SelectProps<T extends string> = {
  label: string;
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
};

export function Select<T extends string>({
  label,
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  invalid,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected?.label ?? placeholder }}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        style={[
          styles.trigger,
          invalid && { borderColor: colors.invalid, backgroundColor: colors.invalidBackground },
          disabled && { opacity: 0.5 },
        ]}
      >
        <Text
          numberOfLines={1}
          color={selected ? colors.foreground : colors.mutedForeground}
          style={styles.value}
        >
          {selected?.label ?? placeholder}
        </Text>
        <ChevronDown size={16} color={colors.mutedForeground} />
      </Pressable>
      <BottomSheet open={open} title={label} onClose={() => setOpen(false)}>
        {options.map((option) => (
          <Pressable
            key={option.value}
            accessibilityRole="menuitem"
            accessibilityState={{ selected: option.value === value }}
            onPress={() => {
              onValueChange(option.value);
              setOpen(false);
            }}
            style={({ pressed }) => [styles.option, pressed && { backgroundColor: colors.accent }]}
          >
            <Text size="base" style={styles.value}>
              {option.label}
            </Text>
            {option.value === value ? <Check size={18} color={colors.primary} /> : null}
          </Pressable>
        ))}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  value: { flex: 1 },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
});
