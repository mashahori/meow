import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { chartColors, colors } from '@/theme';

type PlanChartProps = {
  data: { key: string; name: string; planned: number; spent: number }[];
  formatAmount: (amount: number) => string;
};

export function PlanChart({ data, formatAmount }: PlanChartProps) {
  const maximum = Math.max(...data.flatMap(({ planned, spent }) => [planned, spent]), 1);

  return (
    <View style={styles.container}>
      {data.map(({ key, name, planned, spent }) => (
        <View key={key} style={styles.group}>
          <Text weight="medium">{name}</Text>
          <Bar
            value={planned}
            maximum={maximum}
            color={chartColors.plan}
            formatAmount={formatAmount}
          />
          <Bar
            value={spent}
            maximum={maximum}
            color={spent > planned ? chartColors.overPlan : chartColors.actual}
            formatAmount={formatAmount}
          />
        </View>
      ))}
    </View>
  );
}

type BarProps = {
  value: number;
  maximum: number;
  color: string;
  formatAmount: (amount: number) => string;
};

function Bar({ value, maximum, color, formatAmount }: BarProps) {
  return (
    <View style={styles.row}>
      <View style={styles.track}>
        <View
          style={[styles.bar, { width: `${(value / maximum) * 100}%`, backgroundColor: color }]}
        />
      </View>
      <Text size="xs" color={colors.mutedForeground} numberOfLines={1} style={styles.amount}>
        {formatAmount(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 18 },
  group: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { flex: 1 },
  bar: { height: 12, minWidth: 2, borderTopRightRadius: 3, borderBottomRightRadius: 3 },
  amount: { minWidth: 84, textAlign: 'right' },
});
