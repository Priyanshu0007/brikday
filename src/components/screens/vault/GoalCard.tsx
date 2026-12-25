import React from 'react';
import { View } from 'react-native';
import { observer } from '@legendapp/state/react';
import { useUnistyles } from 'react-native-unistyles';
import { vaultState$, userState$ } from '@/state/store';
import { getCurrencySymbol } from '@/constants/currency';
import { Typography } from '@/ui/Typography';
import { BrutalistCard } from '@/ui/BrutalistCard';
import { ProgressBar } from '@/ui/ProgressBar';
import { GoalAmount } from './GoalAmount';

import { stylesheet } from './styles';

export const GoalCard = observer(
  ({ goalId, onPress }: { goalId: string; onPress: (id: string) => void }) => {
    const { theme } = useUnistyles();
    const goal$ = vaultState$.find((g) => g.id.get() === goalId);
    if (!goal$) return null;

    const saved = goal$.saved.get();
    const target = goal$.target.get();
    const title = goal$.title.get();

    const progress = target > 0 ? saved / target : 0;
    const percentage = Math.round(progress * 100);

    const currencyCode = userState$.currencyCode.get() || 'USD';
    const currencySymbol = getCurrencySymbol(currencyCode);

    const isReached = target > 0 && saved >= target;

    return (
      <BrutalistCard style={stylesheet.cardSpacing} onPress={() => onPress(goalId)}>
        <View style={stylesheet.goalHeader}>
          <Typography variant="bodyBold" style={stylesheet.goalTitle}>
            {title}
          </Typography>
          <Typography
            variant="mono"
            style={[stylesheet.percentBadge, isReached && stylesheet.percentBadgeReached]}
          >
            {percentage}%
          </Typography>
        </View>

        <GoalAmount saved={saved} target={target} currencySymbol={currencySymbol} />
        <ProgressBar
          value={progress}
          color={isReached ? theme.colors.success : theme.colors.warning}
        />
      </BrutalistCard>
    );
  },
);
