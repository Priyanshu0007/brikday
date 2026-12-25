import React from 'react';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

/**
 * Full-screen background with safe areas. The colour is passed as a plain style because
 * Unistyles does not repaint SafeAreaView when the theme changes while it is on screen.
 */
export function Screen({ children, edges }: { children: React.ReactNode; edges?: Edge[] }) {
  const { theme } = useUnistyles();

  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {children}
    </SafeAreaView>
  );
}
