import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { BackButton } from '@/ui/BackButton';
import { View } from 'react-native';
import { Screen } from '@/ui/Screen';
import { StyleSheet } from 'react-native-unistyles';

export default function SettingsRoute() {
  return (
    <Screen edges={['top', 'left', 'right']}>
      {/* Back header */}
      <View style={styles.backHeader}>
        <BackButton />
      </View>

      <SettingsScreen />
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  backHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
}));
