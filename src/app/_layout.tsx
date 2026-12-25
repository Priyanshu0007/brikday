import '@/unistyles';
import { useEffect } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import { useColorScheme, AppState, StatusBar } from 'react-native';
import { useFonts } from 'expo-font';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SpaceMono_400Regular } from '@expo-google-fonts/space-mono';
import { UnistylesRuntime } from 'react-native-unistyles';
import { observer } from '@legendapp/state/react';

import { Colors } from '@/constants/theme';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { setupDevMenu } from '@/state/devtool';
import { migrateToLogSystem } from '@/state/migration';
import { appActions, authState$, notificationState$, uiState$ } from '@/state/store';
import * as Notifications from 'expo-notifications';
import { requestNotificationPermissions } from '@/utils/notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Shown behind screens during transitions
const NAVIGATION_THEMES = {
  light: {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: Colors.light.background },
  },
  dark: { ...DarkTheme, colors: { ...DarkTheme.colors, background: Colors.dark.background } },
};

export default observer(function TabLayout() {
  const colorScheme = useColorScheme();
  const isLoggedIn = authState$.status.get() === 'authenticated';
  const userTheme = uiState$.theme.get() || 'system';

  const activeTheme =
    userTheme === 'system' ? (colorScheme === 'dark' ? 'dark' : 'light') : userTheme;
  const barStyle = activeTheme === 'dark' ? 'light-content' : 'dark-content';

  useEffect(() => {
    // Dynamically apply selected theme configuration to Unistyles
    if (UnistylesRuntime.themeName !== activeTheme) {
      UnistylesRuntime.setTheme(activeTheme);
    }
  }, [activeTheme]);

  useEffect(() => {
    if (__DEV__) {
      setupDevMenu();
    }

    const startupTask = requestIdleCallback(() => {
      // Run one-time migration and init daily log
      migrateToLogSystem();
      appActions.loadTodayLog();

      // Refresh reminders. New users are asked for permission when they first enable one,
      // not by a system prompt over the splash screen.
      if (Object.values(notificationState$.peek()).some((pref) => pref.enabled)) {
        requestNotificationPermissions().then((granted) => {
          if (granted) appActions.rescheduleNotifications();
        });
      }
    });

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        appActions.loadTodayLog();
      }
    });

    return () => {
      cancelIdleCallback(startupTask);
      subscription.remove();
    };
  }, []);
  const [loaded, error] = useFonts({
    'SpaceGrotesk-Bold': SpaceGrotesk_700Bold,
    'PlusJakartaSans-Regular': PlusJakartaSans_400Regular,
    'PlusJakartaSans-Bold': PlusJakartaSans_700Bold,
    'SpaceMono-Regular': SpaceMono_400Regular,
  });

  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={NAVIGATION_THEMES[activeTheme]}>
        <StatusBar barStyle={barStyle} />
        {/* Android's splash screen resets the bar to the system theme when it closes */}
        <AnimatedSplashOverlay onFinish={() => StatusBar.setBarStyle(barStyle)} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          {/* Logging out closes these and returns to index, which shows the login screen */}
          <Stack.Protected guard={isLoggedIn}>
            <Stack.Screen name="settings" />
            <Stack.Screen name="editor" />
            <Stack.Screen name="vault/[id]" />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
});
