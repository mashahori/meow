import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

const SNOWFLAKE_COUNT = 30;

type Snowflake = { left: number; size: number; duration: number; offset: number; drift: number };

function createSnowflakes(): Snowflake[] {
  return Array.from({ length: SNOWFLAKE_COUNT }, () => ({
    left: Math.random(),
    size: 3 + Math.random() * 4,
    duration: 9000 + Math.random() * 9000,
    offset: Math.random(),
    drift: Math.random() * 60 - 30,
  }));
}

export function Snowfall() {
  const { width, height } = useWindowDimensions();
  const [snowflakes] = useState(createSnowflakes);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => setEnabled(!reduced));
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (reduced) =>
      setEnabled(!reduced),
    );
    return () => subscription.remove();
  }, []);

  if (!enabled) return null;

  return (
    <View
      style={styles.container}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {snowflakes.map((snowflake, index) => (
        <FallingSnowflake key={index} {...snowflake} width={width} height={height} />
      ))}
    </View>
  );
}

type FallingSnowflakeProps = Snowflake & { width: number; height: number };

function FallingSnowflake({
  left,
  size,
  duration,
  offset,
  drift,
  width,
  height,
}: FallingSnowflakeProps) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [duration, progress]);

  // Each snowflake starts part of the way down so they do not all fall in one line.
  const start = offset * height;
  const splitAt = 1 - offset;
  const translateY = progress.interpolate({
    inputRange: [0, splitAt, splitAt + 0.0001, 1.0002],
    outputRange: [start, height + size, -size, start],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, drift, 0],
  });

  return (
    <Animated.View
      style={[
        styles.snowflake,
        {
          left: left * width,
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [{ translateX }, { translateY }],
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFill, overflow: 'hidden', pointerEvents: 'none' },
  snowflake: { position: 'absolute', top: 0, backgroundColor: '#e3e8ed' },
});
