import type { HapticFeedbackType } from './haptics';

export type { HapticFeedbackType };

/** react-native-pulsar has no web version. */
export const triggerHaptic = (_type?: HapticFeedbackType) => {};
