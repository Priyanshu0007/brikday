import React from 'react';
import { View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { BrutalistButton } from './BrutalistButton';
import { Typography } from './Typography';

interface ScreenHeaderProps {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function ScreenHeader({ title, subtitle, actionLabel, onActionPress }: ScreenHeaderProps) {
  const { theme } = useUnistyles();

  return (
    <View style={stylesheet.header}>
      <View style={stylesheet.text}>
        <Typography variant="h2" uppercase>
          {title}
        </Typography>
        <Typography variant="mono" style={stylesheet.subtitle}>
          {subtitle}
        </Typography>
      </View>
      {actionLabel ? (
        <BrutalistButton
          size="sm"
          onPress={onActionPress}
          backgroundColor={theme.colors.control}
          style={stylesheet.action}
        >
          {actionLabel}
        </BrutalistButton>
      ) : null}
    </View>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  text: {
    flex: 1,
  },
  subtitle: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  action: {
    alignSelf: 'center',
  },
}));
