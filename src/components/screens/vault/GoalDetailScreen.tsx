import React, { useState, useRef } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { observer } from '@legendapp/state/react';
import { useUnistyles } from 'react-native-unistyles';
import { Redirect } from 'expo-router';
import { parseAmount } from '@/utils/number';
import { Screen } from '@/ui/Screen';
import { appActions, vaultState$, userState$, vaultCelebration$ } from '@/state/store';
import { getCurrencySymbol } from '@/constants/currency';
import { Typography } from '@/ui/Typography';
import { BackButton } from '@/ui/BackButton';
import { ProgressBar } from '@/ui/ProgressBar';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { BrutalistBottomSheet } from '@/ui/BrutalistBottomSheet';
import { BrutalistInput } from '@/ui/BrutalistInput';
import { GoalAmount } from './GoalAmount';
import { GoalHistoryList } from './GoalHistoryList';
import { VaultSimulator } from './VaultSimulator';
import { stylesheet } from './styles';
import { ConfettiOverlay } from '@/ui/ConfettiOverlay';
import { PagerView, type PagerViewHandle } from '@/ui/PagerView';

const TABS = [
  { value: 'history', label: 'HISTORY' },
  { value: 'simulate', label: 'SIMULATE' },
] as const;

export const GoalDetailScreen = observer(({ goalId }: { goalId: string }) => {
  const { theme } = useUnistyles();
  const goal$ = vaultState$.find((g) => g.id.get() === goalId);
  const celebration = vaultCelebration$.get();

  const pagerRef = useRef<PagerViewHandle>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const [addSavingVisible, setAddSavingVisible] = useState(false);
  const [amountInput, setAmountInput] = useState('');
  const [sourceInput, setSourceInput] = useState('');
  const [commentInput, setCommentInput] = useState('');

  if (!goal$) return <Redirect href="/" />;

  const saved = goal$.saved.get();
  const target = goal$.target.get();
  const title = goal$.title.get();

  const progress = target > 0 ? saved / target : 0;
  const percentage = Math.round(progress * 100);
  const isReached = target > 0 && saved >= target;

  const currencyCode = userState$.currencyCode.get() || 'USD';
  const currencySymbol = getCurrencySymbol(currencyCode);

  const handleSaveTransactionSubmit = () => {
    const parsedAmount = parseAmount(amountInput);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid positive savings amount.');
      return;
    }
    appActions.addSavingTransaction(
      goalId,
      parsedAmount,
      sourceInput || 'Manual Savings',
      commentInput || '',
    );
    setAddSavingVisible(false);
    setAmountInput('');
    setSourceInput('');
    setCommentInput('');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      {/* Header */}
      <View style={stylesheet.detailHeader}>
        <BackButton />
        <Typography variant="h3" uppercase style={stylesheet.detailTitle} numberOfLines={2}>
          {title}
        </Typography>
      </View>

      {/* Progress Section */}
      <View style={stylesheet.detailProgressContainer}>
        <View style={stylesheet.detailAmountRow}>
          <View style={stylesheet.detailAmount}>
            <GoalAmount saved={saved} target={target} currencySymbol={currencySymbol} />
          </View>
          <Typography
            variant="mono"
            style={[stylesheet.percentBadge, isReached && stylesheet.percentBadgeReached]}
          >
            {percentage}%
          </Typography>
        </View>
        <ProgressBar
          value={progress}
          height={20}
          color={isReached ? theme.colors.success : theme.colors.warning}
        />
        <SegmentedControl
          options={TABS}
          value={TABS[activeIndex].value}
          onChange={(tab) => {
            const index = TABS.findIndex((t) => t.value === tab);
            setActiveIndex(index);
            pagerRef.current?.setPage(index);
          }}
          style={stylesheet.detailTabs}
        />
      </View>

      {/* Content */}
      <PagerView
        ref={pagerRef}
        style={{ flex: 1 }}
        initialPage={0}
        onPageSelected={(e) => setActiveIndex(e.nativeEvent.position)}
      >
        <View key="0" style={stylesheet.detailContent}>
          <GoalHistoryList goalId={goalId} />
        </View>
        <View key="1" style={stylesheet.detailContent}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <VaultSimulator goalId={goalId} />
          </ScrollView>
        </View>
      </PagerView>

      {/* Sticky Footer */}
      <View style={stylesheet.stickyFooter}>
        <BrutalistButton
          onPress={() => setAddSavingVisible(true)}
          backgroundColor={theme.colors.success}
          size="lg"
        >
          + ADD MONEY
        </BrutalistButton>
      </View>

      {/* Add Money Bottom Sheet */}
      <BrutalistBottomSheet
        visible={addSavingVisible}
        onClose={() => setAddSavingVisible(false)}
        title={`SAVE FOR ${title.toUpperCase()}`}
      >
        <ScrollView
          contentContainerStyle={stylesheet.formContent}
          keyboardShouldPersistTaps="handled"
        >
          <BrutalistInput
            label={`Amount (${currencySymbol})`}
            placeholder="e.g. 500"
            keyboardType="numeric"
            value={amountInput}
            onChangeText={setAmountInput}
          />
          <BrutalistInput
            label="Saved From"
            placeholder="e.g. Freelance project, Salary bonus"
            value={sourceInput}
            onChangeText={setSourceInput}
          />
          <BrutalistInput
            label="Comments"
            placeholder="Any additional notes"
            value={commentInput}
            onChangeText={setCommentInput}
          />

          <BrutalistButton
            onPress={handleSaveTransactionSubmit}
            backgroundColor={theme.colors.success}
            style={stylesheet.submitBtn}
          >
            SAVE MONEY
          </BrutalistButton>
        </ScrollView>
      </BrutalistBottomSheet>

      <ConfettiOverlay
        isActive={celebration?.goalId === goalId}
        onComplete={() => vaultCelebration$.set(null)}
        text={`🎉 GOAL REACHED: ${celebration?.title || ''}`}
      />
    </Screen>
  );
});
