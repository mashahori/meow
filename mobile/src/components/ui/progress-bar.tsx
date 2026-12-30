import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';

type ProgressBarProps = {
  label: string;
  spent: number;
  planned: number;
};

export function ProgressBar({ label, spent, planned }: ProgressBarProps) {
  const percent = planned > 0 ? Math.min(Math.max((spent / planned) * 100, 0), 100) : 0;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
      style={styles.track}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${percent}%`,
            backgroundColor: spent > planned ? colors.progressOver : colors.progressOk,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: 4, backgroundColor: colors.accent, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});
