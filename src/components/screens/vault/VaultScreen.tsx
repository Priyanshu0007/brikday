'use no memo';
import React from 'react';
import { View } from 'react-native';
import { observer } from '@legendapp/state/react';
import { LegendList } from '@legendapp/list/react-native';
import { vaultState$, vaultCelebration$ } from '@/state/store';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { EmptyState } from '@/ui/EmptyState';
import { GoalCard } from './GoalCard';
import { stylesheet } from './styles';
import { router } from 'expo-router';
import { ConfettiOverlay } from '@/ui/ConfettiOverlay';

export const VaultScreen = observer(function VaultScreen() {
  const goals = vaultState$.get();
  const celebration = vaultCelebration$.get();

  // Stable ID array — only recomputes when goals are added/removed, NOT on saved changes
  const goalIdsKey = goals.map((g) => g.id).join('|');
  const goalIds = React.useMemo(() => goalIdsKey.split('|'), [goalIdsKey]);

  const handleGoalPress = React.useCallback((goalId: string) => {
    router.push(`/vault/${goalId}`);
  }, []);

  const renderGoalItem = React.useCallback(
    ({ item }: { item: string }) => <GoalCard goalId={item} onPress={handleGoalPress} />,
    [handleGoalPress],
  );

  return (
    <View style={stylesheet.container}>
      <ScreenHeader
        title="SAVINGS"
        subtitle="SAVE UP TO BUY THINGS"
        actionLabel="MANAGE"
        onActionPress={() => router.push('/editor?tab=vault')}
      />

      {goals.length === 0 ? (
        <EmptyState
          emoji="💵"
          title="No Savings Goals Yet"
          description="Start saving towards something you want. Set a target amount and track your progress brick by brick."
          ctaLabel="ADD A GOAL ➔"
          onCtaPress={() => router.push('/editor?tab=vault')}
        />
      ) : (
        <LegendList
          data={goalIds}
          renderItem={renderGoalItem}
          keyExtractor={(item) => item}
          recycleItems={false}
          contentContainerStyle={stylesheet.listContent}
          style={stylesheet.list}
        />
      )}

      <ConfettiOverlay
        isActive={!!celebration}
        onComplete={() => vaultCelebration$.set(null)}
        text={`🎉 GOAL REACHED: ${celebration?.title || ''}`}
      />
    </View>
  );
});
