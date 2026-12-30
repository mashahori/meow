import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Text } from './text';

export function Badge({ label, muted }: { label: string; muted?: boolean }) {
  return (
    <View style={styles.badge}>
      <Text size="xs" weight="semibold" color={muted ? colors.mutedForeground : colors.foreground}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.accent,
  },
});
