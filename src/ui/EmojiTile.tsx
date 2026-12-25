import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Typography } from './Typography';

/** Emoji in a bordered square, sized so the glyph always keeps the same margin. */
export function EmojiTile({
  emoji,
  size = 34,
  style,
}: {
  emoji: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[stylesheet.tile, { width: size, height: size }, style]}>
      <Typography style={{ fontSize: Math.round(size * 0.5) }}>{emoji}</Typography>
    </View>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.control,
  },
}));
