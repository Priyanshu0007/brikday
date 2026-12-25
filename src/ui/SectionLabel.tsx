import React from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { getReadableTextColor } from '@/utils/color';
import { triggerHaptic } from './haptics';
import { Typography } from './Typography';

interface SectionLabelProps {
  label: string;
  /** Tag colour. Defaults to the neutral paper colour. */
  color?: string;
  /** Short status on the right, e.g. "2/3 DONE" */
  status?: string;
  /** Makes the row toggle its section, with a [ + ] / [ - ] marker */
  collapsed?: boolean;
  onPress?: () => void;
}

/** Coloured tag with a rule. Flat on purpose: only the cards below it are raised. */
export function SectionLabel({ label, color, status, collapsed, onPress }: SectionLabelProps) {
  const { theme } = useUnistyles();
  const background = color ?? theme.colors.paper;

  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'header'}
      accessibilityState={onPress ? { expanded: !collapsed } : undefined}
      onPress={() => {
        triggerHaptic('selection');
        onPress?.();
      }}
      style={stylesheet.row}
    >
      <View style={[stylesheet.tag, { backgroundColor: background }]}>
        <Typography
          variant="bodyBold"
          numberOfLines={1}
          color={getReadableTextColor(background)}
          style={stylesheet.tagText}
        >
          {label}
        </Typography>
      </View>
      <View style={stylesheet.rule} />
      {status ? (
        <Typography variant="mono" style={stylesheet.status}>
          {status}
        </Typography>
      ) : null}
      {onPress ? (
        <Typography variant="mono" style={stylesheet.status}>
          {collapsed ? '[ + ]' : '[ - ]'}
        </Typography>
      ) : null}
    </Pressable>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tag: {
    flexShrink: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
  },
  tagText: {
    fontSize: 13,
    lineHeight: 18,
  },
  rule: {
    flex: 1,
    minWidth: 12,
    height: 2,
    backgroundColor: theme.colors.border,
  },
  status: {
    fontSize: 12,
  },
}));
