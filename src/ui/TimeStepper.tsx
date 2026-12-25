import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { IconButton } from './IconButton';
import { Typography } from './Typography';

const MINUTE_STEP = 5;
const pad = (value: number) => String(value).padStart(2, '0');

interface TimeStepperProps {
  hour: number;
  minute: number;
  onChange: (hour: number, minute: number) => void;
}

/** Picks a time of day without the keyboard. Minutes snap to the next multiple of five. */
export function TimeStepper({ hour, minute, onChange }: TimeStepperProps) {
  const stepHour = (by: number) => onChange((hour + by + 24) % 24, minute);
  const stepMinute = (by: 1 | -1) => {
    const steps = minute / MINUTE_STEP;
    const next = (by > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * MINUTE_STEP;
    const total = (hour * 60 + next + 24 * 60) % (24 * 60);
    onChange(Math.floor(total / 60), total % 60);
  };

  return (
    <View style={stylesheet.row}>
      <Stepper
        label="HOUR"
        value={pad(hour % 12 || 12)}
        onDecrease={() => stepHour(-1)}
        onIncrease={() => stepHour(1)}
      />
      <Stepper
        label="MINUTE"
        value={pad(minute)}
        onDecrease={() => stepMinute(-1)}
        onIncrease={() => stepMinute(1)}
      />
      <View style={stylesheet.period}>
        <Typography variant="h3">{hour < 12 ? 'AM' : 'PM'}</Typography>
      </View>
    </View>
  );
}

function Stepper({
  label,
  value,
  onDecrease,
  onIncrease,
}: {
  label: string;
  value: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <View style={stylesheet.stepper}>
      <Typography variant="mono" style={stylesheet.label}>
        {label}
      </Typography>
      <View style={stylesheet.controls}>
        <IconButton icon="−" label={`${label} earlier`} size={36} onPress={onDecrease} />
        <Typography variant="h3" style={stylesheet.value}>
          {value}
        </Typography>
        <IconButton icon="+" label={`${label} later`} size={36} onPress={onIncrease} />
      </View>
    </View>
  );
}

const stylesheet = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepper: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    width: 40,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  period: {
    height: 36,
    justifyContent: 'center',
  },
}));
