import React from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Typography } from './Typography';

/** Black with a green tick when checked, so it reads the same on neutral and green surfaces. */
export function Checkbox({ checked, size = 26 }: { checked: boolean; size?: number }) {
  const { theme } = useUnistyles();

  const tickStyle = useAnimatedStyle(() => ({
    opacity: withTiming(checked ? 1 : 0, { duration: 150 }),
    transform: [{ scale: withSpring(checked ? 1 : 0.5) }],
  }));

  return (
    <View style={[stylesheet.box, { width: size, height: size }, checked && stylesheet.boxChecked]}>
      <Animated.View style={tickStyle}>
        <Typography variant="bodyBold" color={theme.colors.success} style={stylesheet.tick}>
          ✓
        </Typography>
      </Animated.View>
    </View>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: theme.colors.text,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.background,
  },
  boxChecked: {
    borderColor: theme.colors.onAccent,
    backgroundColor: theme.colors.onAccent,
  },
  tick: {
    fontSize: 14,
    lineHeight: 18,
  },
}));
