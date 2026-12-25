import { PressableScale as PresstoScale } from 'pressto';
import { withUnistyles } from 'react-native-unistyles';

/** Unistyles only repaints React Native's own views, so pressto needs this to follow the theme. */
export const PressableScale = withUnistyles(PresstoScale);
