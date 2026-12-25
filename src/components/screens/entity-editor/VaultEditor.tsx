import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { observer } from '@legendapp/state/react';
import { vaultState$, appActions, userState$ } from '@/state/store';
import { getCurrencySymbol } from '@/constants/currency';
import { formatAmount, parseAmount } from '@/utils/number';
import { useUnistyles } from 'react-native-unistyles';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { BrutalistInput } from '@/ui/BrutalistInput';
import { BrutalistBottomSheet } from '@/ui/BrutalistBottomSheet';
import { ConfirmDeleteSheet } from './ConfirmDeleteSheet';
import { EntityRow } from './EntityRow';

export const VaultEditor = observer(() => {
  const { theme } = useUnistyles();
  const goals = vaultState$.get();
  const currencyCode = userState$.currencyCode.get() || 'USD';
  const currencySymbol = getCurrencySymbol(currencyCode);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');

  const handleEdit = (id: string) => {
    const goal = goals.find((g) => g.id === id);
    if (goal) {
      setTitle(goal.title);
      setTarget(goal.target.toString());
      setEditingId(id);
      setIsAdding(false);
    }
  };

  const handleAdd = () => {
    setTitle('');
    setTarget('');
    setEditingId(null);
    setIsAdding(true);
  };

  const handleSave = () => {
    const targetVal = parseAmount(target);
    if (!title.trim()) {
      Alert.alert('Name Needed', 'Please give this savings goal a name.');
      return;
    }
    if (isNaN(targetVal) || targetVal <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a goal amount greater than zero.');
      return;
    }

    if (isAdding) {
      appActions.addVaultGoal(title, targetVal);
    } else if (editingId) {
      appActions.updateVaultGoal(editingId, { title, target: targetVal });
    }
    setEditingId(null);
    setIsAdding(false);
  };

  const confirmDelete = (id: string) => {
    appActions.deleteVaultGoal(id);
    setDeletingId(null);
  };

  return (
    <View style={{ flex: 1 }}>
      <BrutalistButton
        onPress={handleAdd}
        backgroundColor={theme.colors.success}
        style={{ marginBottom: 16 }}
      >
        + NEW SAVINGS GOAL
      </BrutalistButton>
      {goals.map((goal) => (
        <EntityRow
          key={goal.id}
          title={goal.title}
          detail={`TARGET: ${currencySymbol}${formatAmount(goal.target)}`}
          onEdit={() => handleEdit(goal.id)}
          onDelete={() => setDeletingId(goal.id)}
        />
      ))}

      <BrutalistBottomSheet
        visible={isAdding || editingId !== null}
        onClose={() => {
          setEditingId(null);
          setIsAdding(false);
        }}
        title={isAdding ? 'NEW SAVINGS GOAL' : 'EDIT SAVINGS GOAL'}
      >
        <View>
          <BrutalistInput
            label="GOAL NAME"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. M4 MACBOOK PRO"
          />
          <BrutalistInput
            label={`GOAL AMOUNT (${currencySymbol})`}
            value={target}
            onChangeText={setTarget}
            keyboardType="numeric"
            placeholder="e.g. 3500"
          />
          <BrutalistButton
            onPress={handleSave}
            backgroundColor={theme.colors.success}
            style={{ marginTop: 20 }}
          >
            SAVE
          </BrutalistButton>
        </View>
      </BrutalistBottomSheet>

      <ConfirmDeleteSheet
        visible={deletingId !== null}
        message="Are you sure you want to delete this savings goal?"
        onCancel={() => setDeletingId(null)}
        onConfirm={() => deletingId && confirmDelete(deletingId)}
      />
    </View>
  );
});
