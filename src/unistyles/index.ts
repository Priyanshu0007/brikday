/**
 * Unistyles configuration — imported once at the app entry point.
 *
 * Re-exports the `rem` and `responsive` helpers so consumers
 * only need a single import path:
 *
 *   import { rem, responsive } from '@/unistyles';
 */

import { StyleSheet } from 'react-native-unistyles';
import { Colors, Fonts, Spacing } from '../constants/theme';

// ─── Breakpoints ─────────────────────────────────────────
export const breakpoints = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
} as const;

// ─── Shared Theme Properties ─────────────────────────────
const sharedTheme = {
  borderWidth: 3,
  borderRadius: 4,
} as const;

/** Hard offset shadows. `boxShadow` stays crisp on Android, where `elevation` would blur. */
const hardShadows = (color: string) => ({
  sm: `2px 2px 0px ${color}`,
  md: `3px 3px 0px ${color}`,
  lg: `4px 4px 0px ${color}`,
});

// ─── Themes ──────────────────────────────────────────────
export const lightTheme = {
  colors: Colors.light,
  shadows: hardShadows(Colors.light.border),
  fonts: Fonts,
  spacing: Spacing,
  ...sharedTheme,
} as const;

export const darkTheme = {
  colors: Colors.dark,
  shadows: hardShadows(Colors.dark.border),
  fonts: Fonts,
  spacing: Spacing,
  ...sharedTheme,
} as const;

// ─── TypeScript declaration merging ──────────────────────
export type AppTheme = typeof lightTheme | typeof darkTheme;
type AppBreakpoints = typeof breakpoints;
type AppThemes = {
  light: typeof lightTheme;
  dark: typeof darkTheme;
};

declare module 'react-native-unistyles' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface UnistylesBreakpoints extends AppBreakpoints {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface UnistylesThemes extends AppThemes {}
}

// ─── Initialise ──────────────────────────────────────────
StyleSheet.configure({
  breakpoints,
  themes: {
    light: lightTheme,
    dark: darkTheme,
  },
  settings: {
    initialTheme: 'light',
    adaptiveThemes: false,
  },
});
