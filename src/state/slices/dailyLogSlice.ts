import { observable } from '@legendapp/state';
import { syncObservable } from '@legendapp/state/sync';
import { mmkvPlugin } from '../plugin';
import { DailyLog } from '../types';
import { createMMKV } from 'react-native-mmkv';
import { getLocalDateString } from '@/utils/date';

export const logIndex$ = observable<string[]>([]);
syncObservable(logIndex$, { persist: { name: 'logIndex', plugin: mmkvPlugin } });

export const mmkvStorage = createMMKV({ id: 'brikday-storage' });

export const readLog = (dateStr: string): DailyLog | null => {
  // The web export renders on a server, where there is no storage
  if (process.env.EXPO_OS === 'web' && typeof window === 'undefined') return null;
  const stored = mmkvStorage.getString(`log:${dateStr}`);
  return stored ? JSON.parse(stored) : null;
};

/** The current local date. Read this instead of `new Date()` when the UI must react to midnight. */
export const today$ = observable(getLocalDateString());

// Read synchronously so the first render already knows whether today was started
export const todayLog$ = observable<DailyLog | null>(readLog(today$.peek()));
