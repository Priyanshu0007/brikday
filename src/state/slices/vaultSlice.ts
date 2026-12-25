import { observable } from '@legendapp/state';
import { createSeededList } from '../seededList';
import { VaultGoal } from '../types';
import { initialVaultGoals } from '../hardcoded-data/vault';

export const vaultState$ = createSeededList<VaultGoal>('vaultState', initialVaultGoals);

export const vaultCelebration$ = observable<{ goalId: string; title: string } | null>(null);
