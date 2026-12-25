import React, { useState } from 'react';
import { Alert, View, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Typography } from '@/ui/Typography';
import { BrutalistInput } from '@/ui/BrutalistInput';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { appActions, userState$ } from '@/state/store';
import { Screen } from '@/ui/Screen';

export function LoginScreen() {
  const [username, setUsername] = useState(userState$.username.peek());

  const { theme } = useUnistyles();

  const handleLogin = () => {
    if (!username.trim()) {
      Alert.alert('Name Needed', 'Please enter your username.');
      return;
    }
    appActions.login(username);
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            {/* Branding Header */}
            <View style={styles.header}>
              <Typography variant="h1" style={styles.title} uppercase>
                LOGIN
              </Typography>
              <Typography variant="mono" style={styles.subtitle}>
                LOGIN TO BRIKDAY
              </Typography>
            </View>

            {/* Stark Credentials Form Card */}
            <View style={styles.formContainer}>
              <View style={styles.noteCard}>
                <Typography variant="mono" style={styles.noteText} color={theme.colors.onAccent}>
                  [NOTE]: YOUR DATA IS STILL SAVED ON THIS DEVICE.
                </Typography>
              </View>

              <BrutalistInput
                label="USERNAME"
                value={username}
                onChangeText={setUsername}
                placeholder="Enter username..."
                autoCapitalize="none"
                returnKeyType="go"
                onSubmitEditing={handleLogin}
              />

              <BrutalistButton
                onPress={handleLogin}
                backgroundColor={theme.colors.success}
                style={styles.button}
              >
                LOGIN
              </BrutalistButton>
            </View>

            {/* Bottom disclaimer */}
            <View style={styles.footer}>
              <Typography variant="caption" style={styles.disclaimer}>
                BY LOGGING IN, YOU AGREE TO WORK HARD TOWARDS YOUR GOALS.
              </Typography>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1,
  },
  subtitle: {
    color: theme.colors.textMuted,
  },
  formContainer: {
    gap: 12,
  },
  noteCard: {
    backgroundColor: theme.colors.warning,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    padding: 12,
  },
  noteText: {
    fontSize: 12,
    lineHeight: 17,
  },
  button: {
    marginTop: 4,
  },
  footer: {
    marginTop: 24,
  },
  disclaimer: {
    color: theme.colors.textMuted,
  },
}));
