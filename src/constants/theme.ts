import '@/global.css';

import { Platform } from 'react-native';

/**
 * Both themes share one physical model: flat surfaces with a black outline that cast a hard black
 * shadow. Dark mode gets its depth from three steps of charcoal, not from light borders.
 *
 * `border` is only for outlines, rules and shadows. For a high-contrast fill use `text`, with
 * `background` as the colour on top of it.
 */
export const Colors = {
  light: {
    background: '#FFFFFF', // Screens, and wells inside a card (progress tracks, checkboxes)
    paper: '#F4F4F0', // Panels, inputs and sheets
    card: '#FFFFFF', // Raised cards
    control: '#F4F4F0', // Neutral buttons
    border: '#000000',
    text: '#000000',
    textMuted: '#555555',
    success: '#4ADE80',
    warning: '#FBBF24',
    danger: '#EF4444',
    dangerSoft: '#FFD9D6', // Card that needs attention; keeps normal text colours
    onAccent: '#000000', // Text on success / warning / danger surfaces
  },
  dark: {
    background: '#24222C',
    paper: '#2F2C39',
    card: '#383544',
    control: '#4D495E',
    border: '#000000',
    text: '#F6F3EC',
    textMuted: '#B9B4C7',
    success: '#4ADE80',
    warning: '#FBC02D',
    danger: '#F87168',
    dangerSoft: '#5E3239',
    onAccent: '#000000',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = {
  heading: 'SpaceGrotesk-Bold',
  body: 'PlusJakartaSans-Regular',
  bodyBold: 'PlusJakartaSans-Bold',
  mono: 'SpaceMono-Regular',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
