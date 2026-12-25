import React from 'react';
import { View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { ProgressBar } from '@/ui/ProgressBar';
import { Typography } from '@/ui/Typography';
import { appActions, streak$ } from '@/state/store';
import { observer } from '@legendapp/state/react';
import { getWeekDates, getMonthShortName } from '@/utils/date';

interface Props {
  weekAnchorDate: Date;
}

export const WeeklySummaryCard = observer(({ weekAnchorDate }: Props) => {
  const { theme } = useUnistyles();

  const cells = getWeekDates(weekAnchorDate);
  const firstDay = cells[0]?.date;
  const lastDay = cells[6]?.date;
  const rangeLabel =
    firstDay && lastDay
      ? `${getMonthShortName(firstDay)} ${firstDay.getDate()} – ${getMonthShortName(lastDay)} ${lastDay.getDate()}, ${lastDay.getFullYear()}`
      : '';

  const summary = appActions.getWeekSummary(weekAnchorDate);
  const totalPercentage = Math.round(summary.totalRate * 100);
  const streak = streak$.get();

  const barColor = (rate: number) => (rate === 1 ? theme.colors.success : theme.colors.warning);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Typography variant="h1" style={styles.brand}>
          BRIKDAY
        </Typography>
        <View style={styles.headerRow}>
          <Typography variant="bodyBold">WEEKLY REPORT</Typography>
          <Typography variant="mono" style={styles.dateRange}>
            {rangeLabel}
          </Typography>
        </View>
      </View>

      <View style={styles.mainStats}>
        <View>
          <Typography variant="h1" style={styles.percentageText}>
            {totalPercentage}%
          </Typography>
          <Typography variant="bodyBold" style={styles.accentText}>
            COMPLETION RATE
          </Typography>
        </View>
        <View style={styles.highlights}>
          <Typography variant="bodyBold" style={styles.accentText}>
            🔥 {streak} {streak === 1 ? 'DAY' : 'DAYS'}
          </Typography>
          <Typography variant="bodyBold" style={styles.accentText}>
            BEST: {summary.bestDay}
          </Typography>
        </View>
      </View>

      {summary.perHabitRates.length > 0 && (
        <View style={styles.breakdown}>
          {summary.perHabitRates.map((habit, idx) => (
            <View key={idx}>
              <View style={styles.habitRow}>
                <Typography variant="bodyBold" style={styles.habitTitle} numberOfLines={1}>
                  {habit.title}
                </Typography>
                <Typography variant="mono">{Math.round(habit.rate * 100)}%</Typography>
              </View>
              <ProgressBar value={habit.rate} color={barColor(habit.rate)} height={14} />
            </View>
          ))}
        </View>
      )}

      <Typography variant="mono" style={styles.footerText}>
        BUILT WITH BRIKDAY
      </Typography>
    </View>
  );
});

const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.background,
    borderWidth: 4,
    borderColor: theme.colors.border,
    width: 380, // Fixed width for screenshot consistency
  },
  header: {
    padding: 20,
  },
  brand: {
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateRange: {
    color: theme.colors.textMuted,
  },
  mainStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.warning,
  },
  percentageText: {
    fontSize: 64,
    lineHeight: 70,
    letterSpacing: -2,
    color: theme.colors.onAccent,
  },
  accentText: {
    color: theme.colors.onAccent,
  },
  highlights: {
    alignItems: 'flex-end',
    gap: 2,
  },
  breakdown: {
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  habitTitle: {
    flex: 1,
  },
  footerText: {
    padding: 20,
    textAlign: 'center',
  },
}));
