import React from 'react';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { BrutalistBottomSheet } from '@/ui/BrutalistBottomSheet';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { Typography } from '@/ui/Typography';
import { stylesheet } from './styles';

interface ConfirmDeleteSheetProps {
  visible: boolean;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteSheet({
  visible,
  message,
  onCancel,
  onConfirm,
}: ConfirmDeleteSheetProps) {
  const { theme } = useUnistyles();

  return (
    <BrutalistBottomSheet visible={visible} onClose={onCancel} title="CONFIRM DELETION">
      <Typography variant="body">{message}</Typography>
      <View style={stylesheet.formActions}>
        <BrutalistButton
          onPress={onCancel}
          backgroundColor={theme.colors.control}
          style={stylesheet.formAction}
        >
          CANCEL
        </BrutalistButton>
        <BrutalistButton
          onPress={onConfirm}
          backgroundColor={theme.colors.danger}
          style={stylesheet.formAction}
        >
          DELETE
        </BrutalistButton>
      </View>
    </BrutalistBottomSheet>
  );
}
