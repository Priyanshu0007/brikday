import React from 'react';
import { View, ScrollView, Dimensions } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { BrutalistCard } from '@/ui/BrutalistCard';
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

const numColumns = 5;
const GAP = 8;
const screenWidth = Dimensions.get('window').width;
// Assuming some padding around the modal, say 32 (16 on each side), gap 8
const availableWidth = screenWidth - 32;
const cardSize = Math.floor((availableWidth - (numColumns - 1) * GAP) / numColumns);

export const EmojiPicker = ({ onSelect, selectedEmoji }: EmojiPickerProps) => {
  const { theme } = useUnistyles();

  const handleSelect = (emoji: string) => {
    triggerHaptic('selection');
    onSelect(emoji);
  };

  const renderItem = (item: string) => {
    const isSelected = selectedEmoji === item;

    return (
      <BrutalistCard
        key={item}
        onPress={() => handleSelect(item)}
        backgroundColor={isSelected ? theme.colors.warning : theme.colors.paper}
        style={[styles.emojiCard, { width: cardSize }]}
      >
        <Typography style={styles.emojiText}>{item}</Typography>
      </BrutalistCard>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        {COMMON_EMOJIS.map(renderItem)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create((theme) => ({
  container: {
    height: 300,
    width: '100%',
  },
  listContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: GAP,
    rowGap: GAP,
    paddingVertical: 8,
  },
  emojiCard: {
    alignSelf: 'auto',
    marginVertical: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
  },
  emojiText: {
    fontSize: 24,
    textAlign: 'center',
  },
}));
