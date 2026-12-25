import React from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { triggerHaptic } from './haptics';
import { Typography } from './Typography';

interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}

/** One choice out of a few, always visible. Used for tabs and short option lists alike. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
}: SegmentedControlProps<T>) {
  return (
    <View style={[stylesheet.container, style]}>
      {options.map((option, index) => {
        const isActive = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => {
              triggerHaptic('selection');
              onChange(option.value);
            }}
            style={[
              stylesheet.segment,
              index > 0 && stylesheet.separator,
              isActive && stylesheet.segmentActive,
            ]}
          >
            <Typography
              variant="bodyBold"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[stylesheet.label, isActive && stylesheet.labelActive]}
            >
              {option.label}
            </Typography>
          </Pressable>
        );
      })}
    </View>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  container: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: theme.colors.warning,
  },
  separator: {
    borderLeftWidth: theme.borderWidth,
    borderColor: theme.colors.border,
  },
  label: {
    fontSize: 13,
    fontFamily: theme.fonts.heading,
    color: theme.colors.textMuted,
  },
  labelActive: {
    color: theme.colors.onAccent,
  },
}));
