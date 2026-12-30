import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const SIZE = 220;
const STROKE = 32;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 2;

type DonutChartProps = {
  data: { key: string; value: number; color: string }[];
  children: ReactNode;
};

export function DonutChart({ data, children }: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const segments = data.map((item, index) => {
    const before = data.slice(0, index).reduce((sum, previous) => sum + previous.value, 0);
    return {
      ...item,
      start: total > 0 ? (before / total) * CIRCUMFERENCE : 0,
      length: total > 0 ? (item.value / total) * CIRCUMFERENCE : 0,
    };
  });
  const gap = data.length > 1 ? GAP : 0;

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE} style={styles.startAtTop}>
        {segments.map(({ key, color, start, length }) => (
          <Circle
            key={key}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth={STROKE}
            strokeDasharray={[Math.max(length - gap, 1), CIRCUMFERENCE]}
            strokeDashoffset={-start}
          />
        ))}
      </Svg>
      <View style={styles.center}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: SIZE, height: SIZE, alignSelf: 'center' },
  startAtTop: { transform: [{ rotate: '-90deg' }] },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: STROKE + 8,
  },
});
