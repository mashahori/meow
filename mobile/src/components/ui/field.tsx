import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Text } from './text';

type FieldProps = {
  label: string;
  error?: string;
  counter?: { length: number; max: number };
  children: ReactNode;
};

export function Field({ label, error, counter, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <View style={styles.header}>
        <Text weight="medium" style={styles.label}>
          {label}
        </Text>
        {counter ? (
          <Text
            size="xs"
            weight="medium"
            color={counter.length > counter.max ? colors.invalid : colors.mutedForeground}
          >
            {counter.length}/{counter.max}
          </Text>
        ) : null}
      </View>
      {children}
      {error ? (
        <Text size="xs" weight="medium" color={colors.invalid} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  label: { flexShrink: 1 },
});
