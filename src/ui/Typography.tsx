import React from 'react';
import { Text, TextProps, StyleProp, TextStyle } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

const VARIANT_METRICS = {
  h1: { fontSize: 32, lineHeight: 38 },
  h2: { fontSize: 24, lineHeight: 30 },
  h3: { fontSize: 18, lineHeight: 22 },
  body: { fontSize: 15, lineHeight: 20 },
  bodyBold: { fontSize: 15, lineHeight: 20 },
  mono: { fontSize: 13, lineHeight: 18 },
  caption: { fontSize: 12, lineHeight: 16 },
} as const;

type Variant = keyof typeof VARIANT_METRICS;

interface TypographyProps extends TextProps {
  variant?: Variant;
  color?: string;
  uppercase?: boolean;
  style?: StyleProp<TextStyle>;
}

/**
 * Every variant has a fixed line height. When a style enlarges the font without setting its own
 * line height, scale it along; iOS cuts off glyphs that are taller than their line.
 */
const getScaledLineHeight = (variant: Variant, style: StyleProp<TextStyle>) => {
  const { fontSize, lineHeight } = StyleSheet.flatten(style) ?? {};
  const base = VARIANT_METRICS[variant];
  if (fontSize === undefined || lineHeight !== undefined || fontSize <= base.fontSize) return null;
  return { lineHeight: Math.ceil((fontSize * base.lineHeight) / base.fontSize) };
};

export function Typography({
  children,
  variant = 'body',
  color,
  uppercase = false,
  style,
  ...props
}: TypographyProps) {
  const { theme } = useUnistyles();
  const isHeading = ['h1', 'h2', 'h3'].includes(variant);
  const textTransform = (
    uppercase || (isHeading && uppercase !== false) ? 'uppercase' : undefined
  ) as TextStyle['textTransform'];

  const finalColor = color || theme.colors.text;

  return (
    <Text
      style={[
        stylesheet.base,
        stylesheet[variant],
        { color: finalColor, textTransform },
        getScaledLineHeight(variant, style),
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  base: {
    fontFamily: theme.fonts.body,
  },
  h1: {
    fontFamily: theme.fonts.heading,
    ...VARIANT_METRICS.h1,
    fontWeight: 'bold',
  },
  h2: {
    fontFamily: theme.fonts.heading,
    ...VARIANT_METRICS.h2,
    fontWeight: 'bold',
  },
  h3: {
    fontFamily: theme.fonts.heading,
    ...VARIANT_METRICS.h3,
    fontWeight: 'bold',
  },
  body: {
    fontFamily: theme.fonts.body,
    ...VARIANT_METRICS.body,
  },
  bodyBold: {
    fontFamily: theme.fonts.bodyBold,
    ...VARIANT_METRICS.bodyBold,
    fontWeight: 'bold',
  },
  mono: {
    fontFamily: theme.fonts.mono,
    ...VARIANT_METRICS.mono,
  },
  caption: {
    fontFamily: theme.fonts.body,
    ...VARIANT_METRICS.caption,
    color: theme.colors.textMuted,
  },
}));
