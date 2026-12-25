import React from 'react';
import { Pressable } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { triggerHaptic, HapticFeedbackType } from './haptics';
import { getReadableTextColor } from '@/utils/color';
import { Typography } from './Typography';

interface IconButtonProps {
  /** A glyph such as ✕ or ▶, or one very short word */
  icon: string;
  /** What the button does, for screen readers */
  label: string;
  onPress: () => void;
  size?: number;
  backgroundColor?: string;
  hapticFeedback?: HapticFeedbackType;
}

export function IconButton({
  icon,
  label,
  onPress,
  size = 40,
  backgroundColor,
  hapticFeedback = 'light',
}: IconButtonProps) {
  const { theme } = useUnistyles();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={Math.max(0, (44 - size) / 2)}
      onPress={() => {
        triggerHaptic(hapticFeedback);
        onPress();
      }}
      style={({ pressed }) => [
        stylesheet.button,
        { minWidth: size, height: size, backgroundColor: backgroundColor ?? theme.colors.control },
        pressed && stylesheet.pressed,
      ]}
    >
      <Typography
        variant="bodyBold"
        style={icon.length > 2 && stylesheet.word}
        color={backgroundColor ? getReadableTextColor(backgroundColor) : theme.colors.text}
      >
        {icon}
      </Typography>
    </Pressable>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
  },
  word: {
    fontSize: 13,
    paddingHorizontal: 8,
  },
  pressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
}));
