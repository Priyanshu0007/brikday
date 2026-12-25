import { router } from 'expo-router';

/** Goes back, or to the dashboard when the screen was opened directly (e.g. by a deep link). */
export const goBack = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/');
};
