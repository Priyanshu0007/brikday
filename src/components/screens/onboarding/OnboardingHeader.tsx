import React from 'react';
import { View } from 'react-native';
import { Typography } from '@/ui/Typography';
import { useUnistyles } from 'react-native-unistyles';
import { styles } from './styles';

export function OnboardingHeader() {
  useUnistyles();
  return (
    <View style={styles.header}>
      <Typography variant="h1" style={styles.brandTitle} uppercase>
        BRIKDAY
      </Typography>
    </View>
  );
}
