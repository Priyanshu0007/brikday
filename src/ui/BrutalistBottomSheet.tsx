'use no memo';
import { TrueSheet } from '@lodev09/react-native-true-sheet';
import React, { useEffect, useRef } from 'react';
import { View, type ScrollViewInstance } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { IconButton } from './IconButton';
import { Typography } from './Typography';

const PRESENT_RETRIES = 8;
const PRESENT_RETRY_MS = 250;

interface BrutalistBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /**
   * Ref of the ScrollView rendered in `children`. Enables native scroll handling for long
   * content and uses a fractional detent instead of 'auto'.
   */
  scrollableRef?: React.RefObject<ScrollViewInstance | null>;
  /** Sticky footer content pinned to the bottom of the sheet (only used with scrollableRef). */
  footer?: React.ReactNode;
}

export function BrutalistBottomSheet({
  visible,
  onClose,
  title,
  children,
  scrollableRef,
  footer,
}: BrutalistBottomSheetProps) {
  const sheetRef = useRef<TrueSheet>(null);
  const isPresented = useRef(false);
  const { theme } = useUnistyles();
  const scrollable = scrollableRef !== undefined;

  useEffect(() => {
    if (!visible) {
      if (isPresented.current) {
        sheetRef.current?.dismiss();
        isPresented.current = false;
      }
      return;
    }

    // iOS refuses to present while the screen is still animating in, so try again shortly after
    let retry: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    const present = (attemptsLeft: number) => {
      isPresented.current = true;
      sheetRef.current?.present().catch(() => {
        if (cancelled) return;
        isPresented.current = false;
        if (attemptsLeft > 0) retry = setTimeout(() => present(attemptsLeft - 1), PRESENT_RETRY_MS);
      });
    };
    present(PRESENT_RETRIES);

    return () => {
      cancelled = true;
      clearTimeout(retry);
    };
  }, [visible]);

  // Long scrollable content gets a fixed fractional detent, everything else hugs its content
  const detents: any[] = scrollable ? [0.9] : ['auto'];

  const headerElement = (
    <View style={stylesheet.header}>
      <Typography variant="h2" uppercase numberOfLines={2} style={stylesheet.title}>
        {title}
      </Typography>
      <IconButton icon="✕" label="Close" size={36} onPress={() => sheetRef.current?.dismiss()} />
    </View>
  );

  const footerElement = footer ? (
    <GestureHandlerRootView>
      <View style={stylesheet.footerContainer}>{footer}</View>
    </GestureHandlerRootView>
  ) : undefined;

  return (
    <TrueSheet
      ref={sheetRef}
      detents={detents}
      scrollableRef={scrollableRef}
      style={scrollable ? stylesheet.fill : undefined}
      onDidDismiss={() => {
        isPresented.current = false;
        onClose();
      }}
      backgroundColor={theme.colors.paper}
      cornerRadius={theme.borderRadius}
      grabber={false}
      header={scrollable ? headerElement : undefined}
      footer={scrollable ? footerElement : undefined}
      footerStyle={stylesheet.footer}
      // Float the footer so it stays reachable above the keyboard
      footerOptions={{ position: 'absolute' }}
    >
      {scrollable ? (
        <GestureHandlerRootView style={stylesheet.scrollableContent}>
          {children}
        </GestureHandlerRootView>
      ) : (
        <View style={stylesheet.sheetContent}>
          {headerElement}
          <GestureHandlerRootView style={stylesheet.content}>{children}</GestureHandlerRootView>
        </View>
      )}
    </TrueSheet>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  sheetContent: {
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: theme.borderWidth,
    borderColor: theme.colors.border,
  },
  title: {
    flex: 1,
  },
  content: {
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  fill: {
    flex: 1,
  },
  footer: {
    backgroundColor: theme.colors.paper,
  },
  scrollableContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  footerContainer: {
    borderTopWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
}));
