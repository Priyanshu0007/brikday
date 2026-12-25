import React, { useState } from 'react';
import {
  Alert,
  LayoutAnimation,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  UIManager,
  View,
} from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { router } from 'expo-router';
import { observer } from '@legendapp/state/react';
import { userState$, streak$, appActions, uiState$, notificationState$ } from '@/state/store';
import { Typography } from '@/ui/Typography';
import { BrutalistCard } from '@/ui/BrutalistCard';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { BrutalistInput } from '@/ui/BrutalistInput';
import { BrutalistBottomSheet } from '@/ui/BrutalistBottomSheet';
import { CURRENCY_OPTIONS } from '@/constants/currency';
import { requestNotificationPermissions } from '@/utils/notifications';
import { AVATAR_EMOJI_OPTIONS } from '@/state/hardcoded-data/onboarding-habits';
import { BrutalistToggle } from '@/ui/BrutalistToggle';
import { EmojiTile } from '@/ui/EmojiTile';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { TimeStepper } from '@/ui/TimeStepper';
import { triggerHaptic } from '@/ui/haptics';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const THEME_OPTIONS = [
  { label: 'SYSTEM', value: 'system' },
  { label: 'LIGHT', value: 'light' },
  { label: 'DARK', value: 'dark' },
] as const;

interface ReminderCardProps {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
  time?: { hour: number; minute: number };
  onTimeChange?: (hour: number, minute: number) => void;
}

function ReminderCard({
  title,
  description,
  enabled,
  onToggle,
  time,
  onTimeChange,
}: ReminderCardProps) {
  return (
    <BrutalistCard>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: enabled }}
        onPress={() => {
          triggerHaptic('selection');
          onToggle();
        }}
        style={stylesheet.accordionHeader}
      >
        <View style={stylesheet.actionTextWrapper}>
          <Typography variant="bodyBold">{title}</Typography>
          <Typography variant="caption">{description}</Typography>
        </View>
        <BrutalistToggle value={enabled} />
      </Pressable>
      {enabled && time && onTimeChange ? (
        <View style={stylesheet.timePicker}>
          <TimeStepper hour={time.hour} minute={time.minute} onChange={onTimeChange} />
        </View>
      ) : null}
    </BrutalistCard>
  );
}

export const SettingsScreen = observer(function SettingsScreen() {
  const user = userState$.get();
  const streak = streak$.get();
  const { theme } = useUnistyles();

  // Sheet visible state
  const [sheetType, setSheetType] = useState<'profile' | null>(null);

  // Form local states
  const [profileName, setProfileName] = useState(user.username);
  const [profileRole, setProfileRole] = useState(user.role);
  const [profileAvatar, setProfileAvatar] = useState(user.avatarEmoji);

  // Accordion state
  const [currencyAccordionOpen, setCurrencyAccordionOpen] = useState(false);

  const handleOpenSheet = (type: 'profile') => {
    setSheetType(type);
    // Sync initial states
    if (type === 'profile') {
      setProfileName(user.username);
      setProfileRole(user.role);
      setProfileAvatar(user.avatarEmoji);
    }
  };

  const handleSaveProfile = () => {
    appActions.updateProfile(profileName, profileRole, profileAvatar);
    setSheetType(null);
  };

  const toggleCurrencyAccordion = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCurrencyAccordionOpen(!currencyAccordionOpen);
  };

  const selectCurrency = (code: string) => {
    appActions.updateCurrency(code);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCurrencyAccordionOpen(false);
  };

  const currentTheme = uiState$.theme.get() || 'system';
  const currentCurrency = user.currencyCode || 'USD';
  const notifPrefs = notificationState$.get();

  const toggleNotification = async (key: 'morningReminder' | 'eveningRecap' | 'streakAlert') => {
    const enabled = !notifPrefs[key].enabled;
    if (enabled && !(await requestNotificationPermissions())) {
      Alert.alert(
        'Notifications Are Off',
        'Allow notifications for Brikday in your device settings to use reminders.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }
    appActions.updateNotificationSettings({ [key]: { ...notifPrefs[key], enabled } });
  };

  const updateReminderTime = (
    key: 'morningReminder' | 'eveningRecap',
    hour: number,
    minute: number,
  ) => {
    appActions.updateNotificationSettings({ [key]: { ...notifPrefs[key], hour, minute } });
  };

  return (
    <View style={stylesheet.outerContainer}>
      <ScrollView
        style={stylesheet.container}
        contentContainerStyle={stylesheet.scrollContent}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <ScreenHeader title="SETTINGS" subtitle="ACCOUNT INFO" />

        {/* Profile Card */}
        <BrutalistCard backgroundColor={theme.colors.warning}>
          <View style={stylesheet.profileRow}>
            <EmojiTile emoji={user.avatarEmoji || '🧱'} size={64} style={stylesheet.avatar} />
            <View style={stylesheet.profileDetails}>
              <Typography variant="h3" color={theme.colors.onAccent} uppercase>
                {user.username}
              </Typography>
              <Typography variant="mono" style={stylesheet.profileRoleText}>
                {user.role}
              </Typography>
              <Typography variant="bodyBold" style={stylesheet.streakCount}>
                🔥 STREAK: {streak} {streak === 1 ? 'DAY' : 'DAYS'}
              </Typography>
            </View>
          </View>
        </BrutalistCard>

        {/* Action List Section */}
        <Typography variant="bodyBold" style={stylesheet.sectionTitle} uppercase>
          ACCOUNT OPTIONS
        </Typography>

        <View style={stylesheet.actionList}>
          {/* Action 1: Edit Profile */}
          <BrutalistCard>
            <View style={stylesheet.actionItem}>
              <View style={stylesheet.actionTextWrapper}>
                <Typography variant="bodyBold">YOUR PROFILE</Typography>
                <Typography variant="caption">Change your name, bio and avatar</Typography>
              </View>
              <BrutalistButton
                onPress={() => handleOpenSheet('profile')}
                backgroundColor={theme.colors.control}
                size="sm"
                style={stylesheet.actionBtn}
              >
                EDIT
              </BrutalistButton>
            </View>
          </BrutalistCard>

          {/* Action 2: Database Editor */}
          <BrutalistCard>
            <View style={stylesheet.actionItem}>
              <View style={stylesheet.actionTextWrapper}>
                <Typography variant="bodyBold">YOUR DATA</Typography>
                <Typography variant="caption">Edit Habits, Savings, Projects</Typography>
              </View>
              <BrutalistButton
                onPress={() => router.push('/editor')}
                backgroundColor={theme.colors.control}
                size="sm"
                style={stylesheet.actionBtn}
              >
                OPEN
              </BrutalistButton>
            </View>
          </BrutalistCard>
        </View>

        {/* App Preferences */}
        <Typography variant="bodyBold" style={stylesheet.sectionTitle} uppercase>
          PREFERENCES
        </Typography>

        <View style={stylesheet.actionList}>
          <BrutalistCard>
            <Typography variant="bodyBold">APPEARANCE</Typography>
            <SegmentedControl
              options={THEME_OPTIONS}
              value={currentTheme}
              onChange={(value) => uiState$.theme.set(value)}
              style={stylesheet.themeControl}
            />
          </BrutalistCard>

          <BrutalistCard>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: currencyAccordionOpen }}
              onPress={toggleCurrencyAccordion}
              style={stylesheet.accordionHeader}
            >
              <View style={stylesheet.actionTextWrapper}>
                <Typography variant="bodyBold">CURRENCY</Typography>
                <Typography variant="caption">
                  Current:{' '}
                  {CURRENCY_OPTIONS.find((c) => c.value === currentCurrency)?.label || 'Dollar ($)'}
                </Typography>
              </View>
              <Typography variant="mono">{currencyAccordionOpen ? '[ - ]' : '[ + ]'}</Typography>
            </Pressable>

            {currencyAccordionOpen && (
              <View style={stylesheet.accordionContent}>
                {CURRENCY_OPTIONS.map((option) => (
                  <Pressable
                    key={option.value}
                    style={[
                      stylesheet.accordionOption,
                      currentCurrency === option.value && stylesheet.accordionOptionSelected,
                    ]}
                    onPress={() => selectCurrency(option.value)}
                  >
                    <Typography
                      variant="bodyBold"
                      color={
                        currentCurrency === option.value
                          ? theme.colors.text
                          : theme.colors.textMuted
                      }
                    >
                      {option.label}
                    </Typography>
                    {currentCurrency === option.value && (
                      <Typography variant="bodyBold" color={theme.colors.text}>
                        ✓
                      </Typography>
                    )}
                  </Pressable>
                ))}
              </View>
            )}
          </BrutalistCard>
        </View>

        {/* Notifications */}
        <Typography variant="bodyBold" style={stylesheet.sectionTitle} uppercase>
          NOTIFICATIONS
        </Typography>

        <View style={stylesheet.actionList}>
          <ReminderCard
            title="MORNING REMINDER"
            description="Time to build."
            enabled={notifPrefs.morningReminder.enabled}
            onToggle={() => toggleNotification('morningReminder')}
            time={notifPrefs.morningReminder}
            onTimeChange={(hour, minute) => updateReminderTime('morningReminder', hour, minute)}
          />
          <ReminderCard
            title="EVENING RECAP"
            description="Did you finish your habits?"
            enabled={notifPrefs.eveningRecap.enabled}
            onToggle={() => toggleNotification('eveningRecap')}
            time={notifPrefs.eveningRecap}
            onTimeChange={(hour, minute) => updateReminderTime('eveningRecap', hour, minute)}
          />
          <ReminderCard
            title="STREAK ALERT"
            description="Warn if streak is at risk at 21:30"
            enabled={notifPrefs.streakAlert.enabled}
            onToggle={() => toggleNotification('streakAlert')}
          />
        </View>

        {/* Emergency Logout */}
        <BrutalistButton
          onPress={() => appActions.logout()}
          backgroundColor={theme.colors.danger}
          style={stylesheet.logoutButton}
        >
          LOG OUT
        </BrutalistButton>
      </ScrollView>

      {/* Profile Edit Sheet */}
      <BrutalistBottomSheet
        visible={sheetType === 'profile'}
        onClose={() => setSheetType(null)}
        title="EDIT PROFILE"
      >
        <View style={stylesheet.form}>
          <BrutalistInput
            label="USERNAME"
            value={profileName}
            onChangeText={setProfileName}
            placeholder="Change username..."
          />
          <BrutalistInput
            label="BIO / ROLE"
            value={profileRole}
            onChangeText={setProfileRole}
            placeholder="Change bio/role..."
          />
          <Typography variant="bodyBold" style={stylesheet.avatarLabel}>
            AVATAR
          </Typography>
          <View style={stylesheet.avatarGrid}>
            {AVATAR_EMOJI_OPTIONS.map((emoji) => {
              const isSelected = emoji === profileAvatar;
              return (
                <Pressable
                  key={emoji}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    triggerHaptic('selection');
                    setProfileAvatar(emoji);
                  }}
                  style={[stylesheet.avatarOption, isSelected && stylesheet.avatarOptionSelected]}
                >
                  <Typography style={stylesheet.avatarOptionEmoji}>{emoji}</Typography>
                </Pressable>
              );
            })}
          </View>
          <BrutalistButton
            onPress={handleSaveProfile}
            backgroundColor={theme.colors.success}
            style={stylesheet.submitBtn}
          >
            SAVE CHANGES
          </BrutalistButton>
        </View>
      </BrutalistBottomSheet>
    </View>
  );
});

const stylesheet = StyleSheet.create((theme) => ({
  outerContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    borderWidth: theme.borderWidth,
  },
  profileDetails: {
    flex: 1,
  },
  profileRoleText: {
    color: theme.colors.onAccent,
  },
  streakCount: {
    color: theme.colors.onAccent,
    fontSize: 13,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 16,
    marginTop: 20,
    marginBottom: 4,
  },
  actionList: {},
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionTextWrapper: {
    flex: 1,
  },
  actionBtn: {
    alignSelf: 'auto',
    minWidth: 100,
  },
  logoutButton: {
    marginTop: 30,
  },
  form: {
    marginTop: -8,
  },
  avatarLabel: {
    fontSize: 13,
    marginTop: 8,
    marginBottom: 6,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -2,
  },
  avatarOption: {
    width: '10%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: theme.borderRadius,
  },
  avatarOptionSelected: {
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.warning,
  },
  avatarOptionEmoji: {
    fontSize: 18,
  },
  themeControl: {
    marginTop: 10,
  },
  submitBtn: {
    marginTop: 16,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accordionContent: {
    marginTop: 16,
    borderTopWidth: 2,
    borderColor: theme.colors.border,
    paddingTop: 8,
  },
  accordionOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  accordionOptionSelected: {
    backgroundColor: theme.colors.paper,
    borderRadius: theme.borderRadius,
  },
  timePicker: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 2,
    borderColor: theme.colors.border,
  },
}));
