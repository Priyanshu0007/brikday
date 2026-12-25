import React from 'react';
import { Text, View } from 'react-native';
import { formatAmount } from '@/utils/number';
import { Typography } from '@/ui/Typography';
import { stylesheet } from './styles';

interface GoalAmountProps {
  saved: number;
  target: number;
  currencySymbol: string;
}

/** "$3,350 / $3,500 SAVED", with the saved part leading. */
export function GoalAmount({ saved, target, currencySymbol }: GoalAmountProps) {
  return (
    <View style={stylesheet.amountRow}>
      <Typography style={stylesheet.amountSaved} numberOfLines={1} adjustsFontSizeToFit>
        {/* The heading font has no glyph for some currency symbols */}
        <Text style={stylesheet.currency}>{currencySymbol}</Text>
        {formatAmount(saved)}
      </Typography>
      <Typography style={stylesheet.amountTarget} numberOfLines={1}>
        / <Text style={stylesheet.currencyMuted}>{currencySymbol}</Text>
        {formatAmount(target)} SAVED
      </Typography>
    </View>
  );
}
