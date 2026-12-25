import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { BrutalistCard } from '@/ui/BrutalistCard';
import { EmojiTile } from '@/ui/EmojiTile';
import { IconButton } from '@/ui/IconButton';
import { Typography } from '@/ui/Typography';

interface EntityRowProps {
  title: string;
  detail: string;
  emoji?: string;
  onEdit: () => void;
  onDelete: () => void;
  /** Extra tag under the detail line */
  children?: React.ReactNode;
}

/** One item in YOUR DATA, with its actions in plain sight. */
export function EntityRow({ title, detail, emoji, onEdit, onDelete, children }: EntityRowProps) {
  return (
    <BrutalistCard padding={12}>
      <View style={stylesheet.row}>
        {emoji ? <EmojiTile emoji={emoji} /> : null}
        <View style={stylesheet.text}>
          <Typography variant="bodyBold">{title}</Typography>
          <Typography variant="caption" style={stylesheet.detail}>
            {detail}
          </Typography>
          {children}
        </View>
        <IconButton icon="EDIT" label={`Edit ${title}`} onPress={onEdit} />
        <IconButton icon="✕" label={`Delete ${title}`} onPress={onDelete} />
      </View>
    </BrutalistCard>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  text: {
    flex: 1,
  },
  detail: {
    color: theme.colors.textMuted,
    marginTop: 1,
  },
}));
