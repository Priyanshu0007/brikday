import React from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Typography } from '@/ui/Typography';
import { triggerHaptic } from '@/ui/haptics';

const COMMON_EMOJIS = [
  '💪',
  '🏃‍♂️',
  '📚',
  '🧘',
  '💧',
  '🎨',
  '💻',
  '🏋️',
  '🍳',
  '✍️',
  '🎵',
  '🌿',
  '🍎',
  '💤',
  '🧠',
  '💸',
  '🧹',
  '🚲',
  '🎸',
  '📱',
  '☀️',
  '☕',
  '🚀',
  '🎯',
  '🧘‍♀️',
  '🧗',
  '🔥',
  '💡',
  '📖',
  '📅',
];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  selectedEmoji?: string;
}

const COLUMNS = 6;

/** An emoji from outside the list (e.g. from onboarding) takes the first tile. */
const getOptions = (selected?: string) =>
  !selected || COMMON_EMOJIS.includes(selected)
    ? COMMON_EMOJIS
    : [selected, ...COMMON_EMOJIS.slice(0, -1)];

export const EmojiPicker = ({ onSelect, selectedEmoji }: EmojiPickerProps) => (
  <View style={styles.grid}>
    {getOptions(selectedEmoji).map((emoji) => {
      const isSelected = selectedEmoji === emoji;
      return (
        <View key={emoji} style={styles.cell}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => {
              triggerHaptic('selection');
              onSelect(emoji);
            }}
            style={[styles.tile, isSelected && styles.tileSelected]}
          >
            <Typography style={styles.emoji}>{emoji}</Typography>
          </Pressable>
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create((theme) => ({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -3,
  },
  cell: {
    width: `${100 / COLUMNS}%`,
    padding: 3,
  },
  tile: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.control,
  },
  tileSelected: {
    borderWidth: theme.borderWidth,
    backgroundColor: theme.colors.warning,
    boxShadow: theme.shadows.sm,
  },
  emoji: {
    fontSize: 22,
  },
}));
