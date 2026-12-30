import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { getAxisTicks } from '@/lib/axis-ticks';
import { formatDate } from '@/lib/date-format';
import { formatNumber } from '@/lib/number-format';
import { chartColors, colors } from '@/theme';

const CHART_HEIGHT = 200;
const LABEL_EVERY_DAYS = 5;

type DailyChartProps = {
  data: { date: string; amount: number }[];
  formatAmount: (amount: number) => string;
};

export function DailyChart({ data, formatAmount }: DailyChartProps) {
  const largest = data.reduce<DailyChartProps['data'][number] | undefined>(
    (max, day) => (!max || day.amount > max.amount ? day : max),
    undefined,
  );
  const [selectedDate, setSelectedDate] = useState<string>();
  const selected = data.find(({ date }) => date === selectedDate) ?? largest;
  const ticks = getAxisTicks(largest?.amount ?? 0);
  const maximum = ticks[ticks.length - 1];

  return (
    <View style={styles.container}>
      {selected ? (
        <Text color={colors.mutedForeground} accessibilityLiveRegion="polite">
          {formatDate(selected.date)} ·{' '}
          <Text weight="semibold">{formatAmount(selected.amount)}</Text>
        </Text>
      ) : null}
      <View style={styles.chart}>
        <View style={styles.axis}>
          {ticks.map((tick) => (
            <Text
              key={tick}
              size="xs"
              color={colors.mutedForeground}
              numberOfLines={1}
              style={[styles.tick, { bottom: (tick / maximum) * CHART_HEIGHT - 8 }]}
            >
              {formatNumber(tick)}
            </Text>
          ))}
        </View>
        <View style={styles.plot}>
          {ticks.map((tick) => (
            <View
              key={tick}
              style={[styles.gridLine, { bottom: (tick / maximum) * CHART_HEIGHT }]}
            />
          ))}
          <View style={styles.bars}>
            {data.map(({ date, amount }) => (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={`${formatDate(date)}: ${formatAmount(amount)}`}
                accessibilityState={{ selected: date === selected?.date }}
                onPress={() => setSelectedDate(date)}
                style={styles.day}
              >
                <View
                  style={[
                    styles.bar,
                    {
                      height: (amount / maximum) * CHART_HEIGHT,
                      opacity: date === selected?.date ? 1 : 0.55,
                    },
                  ]}
                />
              </Pressable>
            ))}
          </View>
          <View style={styles.labels}>
            {data.map(({ date }, index) => (
              <View key={date} style={styles.label}>
                {index % LABEL_EVERY_DAYS === 0 ? (
                  <Text size="xs" color={colors.mutedForeground} style={styles.labelText}>
                    {Number(date.slice(8))}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 20 },
  chart: { flexDirection: 'row', gap: 8 },
  axis: { width: 60, height: CHART_HEIGHT },
  tick: { position: 'absolute', right: 0 },
  plot: { flex: 1 },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    marginBottom: 20,
    backgroundColor: chartColors.grid,
  },
  bars: { height: CHART_HEIGHT, flexDirection: 'row' },
  day: { flex: 1, height: '100%', justifyContent: 'flex-end', paddingHorizontal: 1 },
  bar: {
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: chartColors.actual,
  },
  labels: { height: 20, flexDirection: 'row', paddingTop: 4 },
  label: { flex: 1, alignItems: 'center' },
  labelText: { width: 24, textAlign: 'center' },
});
