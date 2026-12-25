import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

/** Above this many steps the bricks get too thin to count, so the bar becomes continuous. */
const MAX_BRICKS = 12;

interface ProgressBarProps {
  /** 0 to 1 */
  value: number;
  color?: string;
  height?: number;
  /** Draws one brick per step (e.g. one per milestone) instead of a continuous fill. */
  steps?: number;
  style?: StyleProp<ViewStyle>;
}

export function ProgressBar({ value, color, height = 16, steps, style }: ProgressBarProps) {
  const { theme } = useUnistyles();
  const progress = Math.max(0, Math.min(1, value));
  const fillColor = color ?? theme.colors.warning;

  const fillStyle = useAnimatedStyle(() => ({
    width: withTiming(`${progress * 100}%`, { duration: 250 }),
  }));

  const accessibility = {
    accessible: true,
    accessibilityRole: 'progressbar',
    accessibilityValue: { min: 0, max: 100, now: Math.round(progress * 100) },
  } as const;

  if (steps && steps <= MAX_BRICKS) {
    const filled = Math.round(progress * steps);
    return (
      <View style={[stylesheet.bricks, style]} {...accessibility}>
        {Array.from({ length: steps }, (_, i) => (
          <View
            key={i}
            style={[
              stylesheet.brick,
              { height, backgroundColor: i < filled ? fillColor : theme.colors.background },
            ]}
          />
        ))}
      </View>
    );
  }

  return (
    <View style={[stylesheet.track, { height }, style]} {...accessibility}>
      <Animated.View
        style={[
          stylesheet.fill,
          // The leading edge only makes sense while the bar is partly full
          { backgroundColor: fillColor, borderRightWidth: progress > 0 && progress < 1 ? 2 : 0 },
          fillStyle,
        ]}
      />
    </View>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  track: {
    alignSelf: 'stretch',
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 2,
    backgroundColor: theme.colors.background,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderColor: theme.colors.border,
  },
  bricks: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: 3,
  },
  brick: {
    flex: 1,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 2,
  },
}));
