import React from 'react';
import { View, Pressable } from 'react-native';
import { type SharedValue } from 'react-native-reanimated';
import { Typography } from '@/ui/Typography';
import { BrutalistToggle } from '@/ui/BrutalistToggle';
import { TimeStepper } from '@/ui/TimeStepper';
import { triggerHaptic } from '@/ui/haptics';
import { SlideContent } from './SlideContent';
import { styles } from './styles';

interface NotificationSlideProps {
  activeIndex: SharedValue<number>;
  notificationsEnabled: boolean;
  onToggleNotifications: (enabled: boolean) => void;
  reminderHour: number;
  reminderMinute: number;
  onTimeChange: (hour: number, minute: number) => void;
}

export function NotificationSlide({
  activeIndex,
  notificationsEnabled,
  onToggleNotifications,
  reminderHour,
  reminderMinute,
  onTimeChange,
}: NotificationSlideProps) {
  return (
    <SlideContent index={4} activeIndex={activeIndex}>
      <View style={styles.finalEmoji}>
        <Typography variant="h1" style={styles.emojiTextLarge}>
          🔔
        </Typography>
      </View>

      <Typography variant="h2" style={[styles.slideTitle, { textAlign: 'center' }]}>
        STAY ON TRACK
      </Typography>
      <Typography variant="body" style={[styles.slideDescription, { textAlign: 'center' }]}>
        Get a daily reminder to check off your habits. You can always change this in settings.
      </Typography>

      <View style={styles.notifContainer}>
        {/* Toggle */}
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: notificationsEnabled }}
          onPress={() => {
            triggerHaptic('selection');
            onToggleNotifications(!notificationsEnabled);
          }}
          style={styles.notifToggleRow}
        >
          <View style={styles.notifToggleLabel}>
            <Typography style={styles.notifToggleEmoji}>⏰</Typography>
            <Typography variant="bodyBold">MORNING REMINDER</Typography>
          </View>
          <BrutalistToggle value={notificationsEnabled} />
        </Pressable>

        {/* Time Picker (only if enabled) */}
        {notificationsEnabled && (
          <TimeStepper hour={reminderHour} minute={reminderMinute} onChange={onTimeChange} />
        )}
      </View>

      <View style={styles.motivationBox}>
        <Typography variant="mono" style={styles.motivationText}>
          {'"DISCIPLINE IS THE BRIDGE BETWEEN\nGOALS AND ACCOMPLISHMENT"'}
        </Typography>
      </View>
    </SlideContent>
  );
}
