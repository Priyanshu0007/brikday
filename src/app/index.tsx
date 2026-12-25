import React, { useEffect } from 'react';
import { OnboardingScreen } from '@/components/screens/onboarding';
import {
  appActions,
  authState$,
  streak$,
  today$,
  todayLog$,
  uiState$,
  userState$,
} from '@/state/store';
import { Screen } from '@/ui/Screen';
import { Typography } from '@/ui/Typography';
import { observer } from '@legendapp/state/react';
import { router, useIsFocused } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { StartDayPromptSheet } from '@/components/screens/StartDayPromptSheet';
import { getLocalDateString } from '@/utils/date';

import { AnalyticsScreen } from '@/components/screens/AnalyticsScreen';
import { BlueprintScreen } from '@/components/screens/BlueprintScreen';
import { HabitsScreen } from '@/components/screens/HabitsScreen';
import { LoginScreen } from '@/components/screens/LoginScreen';
import { VaultScreen } from '@/components/screens/vault';
import { triggerHaptic } from '@/ui/haptics';
import { PressableScale } from '@/ui/PressableScale';

const DashboardHeader = observer(() => {
  const user = userState$.get();
  const streak = streak$.get();

  return (
    <View style={styles.header}>
      <View style={styles.headerTitleRow}>
        <Typography variant="h2" uppercase style={styles.headerLogo}>
          BRIKDAY
        </Typography>
        <View style={styles.headerRightRow}>
          <View style={styles.streakBadge}>
            <Typography variant="mono" style={styles.streakText}>
              🔥 {streak}D STREAK
            </Typography>
          </View>
          <PressableScale
            onPress={() => {
              triggerHaptic('selection');
              router.push('/settings');
            }}
            accessibilityRole="button"
            accessibilityLabel="Settings"
            style={styles.profileButton}
          >
            <Typography style={styles.profileIcon}>{user.avatarEmoji || '🧱'}</Typography>
          </PressableScale>
        </View>
      </View>
      <Typography variant="caption" style={styles.headerSub}>
        {`USER: ${user.username.toUpperCase()} // ONLINE`}
      </Typography>
    </View>
  );
});

const AppDashboard = observer(() => {
  const activeTab = uiState$.activeTab.get();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  const log = todayLog$.get();
  const dismissedDate = uiState$.dismissedStartDayPromptForDate.get();
  const todayStr = today$.get();
  // iOS cannot present a sheet from a covered screen, so wait until the user is back here
  const showPrompt = isFocused && !log && dismissedDate !== todayStr;

  useEffect(() => {
    // Load the new day when the app stays open past midnight
    const checkRollover = () => {
      if (today$.peek() !== getLocalDateString()) {
        appActions.loadTodayLog();
      }
    };

    // Run immediately on render
    checkRollover();

    const interval = setInterval(checkRollover, 15000); // check every 15s
    return () => clearInterval(interval);
  }, []);

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'engine':
        return <HabitsScreen />;
      case 'vault':
        return <VaultScreen />;
      case 'blueprint':
        return <BlueprintScreen />;
      case 'analytics':
        return <AnalyticsScreen />;
      default:
        return <HabitsScreen />;
    }
  };

  const handleTabPress = (tabId: typeof activeTab) => {
    triggerHaptic('selection');
    uiState$.activeTab.set(tabId);
  };

  const tabs = [
    { id: 'engine', label: 'HABITS', icon: '✅' },
    { id: 'vault', label: 'SAVINGS', icon: '💵' },
    { id: 'blueprint', label: 'PROJECTS', icon: '🧱' },
    { id: 'analytics', label: 'ANALYTICS', icon: '📊' },
  ] as const;

  return (
    <Screen edges={['top', 'left', 'right']}>
      {/* Header */}
      <DashboardHeader />

      {/* Screen Area */}
      <View style={styles.screenArea}>
        <Animated.View
          key={activeTab}
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(100)}
          style={styles.animatedScreen}
        >
          {renderActiveScreen()}
        </Animated.View>
      </View>

      {/* Stark Neo-Brutalist Tab Bar */}
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom - 8, 8) }]}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <PressableScale
              key={tab.id}
              onPress={() => handleTabPress(tab.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
            >
              <Typography variant="mono" style={styles.tabIcon}>
                {tab.icon}
              </Typography>
              <Typography
                variant="caption"
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              >
                {tab.label}
              </Typography>
            </PressableScale>
          );
        })}
      </View>

      <StartDayPromptSheet
        visible={showPrompt}
        onClose={() => {
          appActions.dismissStartDayPrompt();
        }}
        onStartDay={() => {
          appActions.generateDailyLogIfMissing();
          uiState$.activeTab.set('engine');
        }}
      />
    </Screen>
  );
});

export default observer(function HomeScreen() {
  const status = authState$.status.get();
  useUnistyles();

  const renderContent = () => {
    switch (status) {
      case 'onboarding':
        return <OnboardingScreen />;
      case 'login':
        return <LoginScreen />;
      case 'authenticated':
      default:
        return <AppDashboard />;
    }
  };

  return <View style={styles.root}>{renderContent()}</View>;
});

const styles = StyleSheet.create((theme) => ({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLogo: {
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  streakBadge: {
    backgroundColor: theme.colors.warning,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  streakText: {
    color: theme.colors.onAccent,
    fontSize: 13,
    fontFamily: theme.fonts.heading,
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.control,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    fontSize: 18,
    lineHeight: 22,
  },
  headerSub: {
    fontSize: 11,
    fontFamily: theme.fonts.mono,
    color: theme.colors.textMuted,
  },
  screenArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  animatedScreen: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    paddingTop: 10,
    paddingHorizontal: 12,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 3,
    borderRadius: theme.borderRadius,
    borderWidth: theme.borderWidth,
    borderColor: 'transparent',
    paddingVertical: 6,
  },
  tabButtonActive: {
    backgroundColor: theme.colors.warning,
    borderColor: theme.colors.border,
    boxShadow: theme.shadows.sm,
  },
  tabIcon: {
    fontSize: 20,
    lineHeight: 24,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: theme.fonts.heading,
    fontWeight: 'bold',
    color: theme.colors.textMuted,
  },
  tabLabelActive: {
    color: theme.colors.onAccent,
  },
}));
