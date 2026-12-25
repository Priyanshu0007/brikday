import { goBack } from '@/utils/navigation';
import { PressableScale } from './PressableScale';
import React from 'react';
import { StyleSheet } from 'react-native-unistyles';
import { triggerHaptic } from './haptics';
import { Typography } from './Typography';

export function BackButton() {
  return (
    <PressableScale
      onPress={() => {
        triggerHaptic('light');
        goBack();
      }}
      style={stylesheet.button}
    >
      <Typography variant="bodyBold">◀ BACK</Typography>
    </PressableScale>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  button: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.control,
  },
}));
