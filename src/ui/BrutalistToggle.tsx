import React from 'react';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

/** Square switch. Display only: the row around it is the control, so the whole row is tappable. */
export function BrutalistToggle({ value }: { value: boolean }) {
  const { theme } = useUnistyles();
  const trackColor = value ? theme.colors.success : theme.colors.background;
  const thumbColor = value ? theme.colors.onAccent : theme.colors.textMuted;

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(trackColor, { duration: 150 }),
  }));
  const thumbStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(thumbColor, { duration: 150 }),
    transform: [{ translateX: withTiming(value ? 22 : 0, { duration: 150 }) }],
  }));

  return (
    <Animated.View style={[stylesheet.track, trackStyle]}>
      <Animated.View style={[stylesheet.thumb, thumbStyle]} />
    </Animated.View>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  track: {
    width: 54,
    height: 32,
    padding: 3,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 2,
  },
}));
