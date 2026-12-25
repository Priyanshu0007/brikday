import { appActions, habitTemplates$, today$ } from '@/state/store';
import { DailyHabitEntry } from '@/state/types';
import { BrutalistBottomSheet } from '@/ui/BrutalistBottomSheet';
import { BrutalistCard } from '@/ui/BrutalistCard';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { Checkbox } from '@/ui/Checkbox';
import { EmojiTile } from '@/ui/EmojiTile';
import { EmptyState } from '@/ui/EmptyState';
import { IconButton } from '@/ui/IconButton';
import { ProgressBar } from '@/ui/ProgressBar';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { SectionLabel } from '@/ui/SectionLabel';
import { SegmentedControl } from '@/ui/SegmentedControl';
import ViewShot, { ViewShotRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { WeeklySummaryCard } from './WeeklySummaryCard';
import { triggerHaptic } from '@/ui/haptics';
import { StrikethroughText } from '@/ui/StrikethroughText';
import { Typography } from '@/ui/Typography';
import {
  getDayName,
  getLocalDateString,
  getMonthFullName,
  getMonthGrid,
  getMonthShortName,
  getWeekDates,
  isSameDay,
  parseLocalDateString,
  shiftMonth,
  getYearGrid,
  YearGridCell,
} from '@/utils/date';
import { observer } from '@legendapp/state/react';
import { router } from 'expo-router';
import { PressableScale } from '@/ui/PressableScale';
import React, { useState, useRef } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

// Read-only habit item for the bottom sheet detail view
const ReadOnlyHabitItem = ({ entry, dateStr }: { entry: DailyHabitEntry; dateStr: string }) => {
  const title = entry.title;
  const isCompleted = entry.completed;
  const todayStr = getLocalDateString();
  const isPast = dateStr < todayStr;
  const isNeglected = !isCompleted && isPast;
  const note = entry.note;

  const { theme } = useUnistyles();

  const textColor = isCompleted ? theme.colors.onAccent : theme.colors.text;

  return (
    <BrutalistCard
      accentColor={isCompleted ? theme.colors.success : undefined}
      neglected={isNeglected}
      padding={12}
    >
      <View style={styles.itemRow}>
        <Checkbox checked={isCompleted} />
        <EmojiTile emoji={entry.emoji || '⚡'} />
        <View style={styles.textContainer}>
          <StrikethroughText struck={isCompleted} color={textColor}>
            {title}
          </StrikethroughText>
          {isNeglected && (
            <Typography variant="caption" style={styles.itemDetail}>
              ✕ Missed
            </Typography>
          )}
          {note && (
            <Typography variant="caption" color={textColor} style={styles.itemDetail}>
              {note}
            </Typography>
          )}
        </View>
      </View>
    </BrutalistCard>
  );
};

const VIEW_MODES = [
  { value: 'week', label: 'WEEK' },
  { value: 'month', label: 'MONTH' },
  { value: 'year', label: 'YEAR' },
] as const;

const YEAR_CELL = 16;
const YEAR_GAP = 3;
const YEAR_COLUMN_WIDTH = YEAR_CELL + YEAR_GAP;

export const AnalyticsScreen = observer(function AnalyticsScreen() {
  const habits = habitTemplates$.get() || [];
  // Observed, so the highlighted day moves on when the app stays open past midnight
  const today = parseLocalDateString(today$.get());

  const { theme } = useUnistyles();

  const insights = React.useMemo(() => {
    return appActions.generateInsights();
  }, []);

  // View modes: 'week' | 'month' | 'year'
  const [viewMode, setViewMode] = useState<'week' | 'month' | 'year'>('week');

  const shareRef = useRef<ViewShotRef>(null);

  const handleShare = async () => {
    try {
      if (shareRef.current?.capture) {
        const uri = await shareRef.current.capture();
        await Sharing.shareAsync(uri);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Bottom Sheet
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Navigation anchors
  const [weekAnchorDate, setWeekAnchorDate] = useState<Date>(new Date());
  const [monthAnchorDate, setMonthAnchorDate] = useState<Date>(new Date());
  const [yearAnchorDate, setYearAnchorDate] = useState<Date>(new Date());

  // Week cells
  const weekCells = React.useMemo(() => {
    const cells = getWeekDates(weekAnchorDate);
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    return cells.map((cell) => ({
      ...cell,
      dayName: dayNames[cell.date.getDay()],
    }));
  }, [weekAnchorDate]);

  // Month cells
  const monthCells = React.useMemo(() => getMonthGrid(monthAnchorDate), [monthAnchorDate]);

  // Year cells
  const yearCells = React.useMemo(
    () => getYearGrid(yearAnchorDate.getFullYear()),
    [yearAnchorDate],
  );

  const yearScrollRef = React.useRef<ScrollViewInstance>(null);

  React.useEffect(() => {
    if (viewMode === 'year' && yearScrollRef.current) {
      const today = new Date();
      if (yearAnchorDate.getFullYear() === today.getFullYear()) {
        const todayCell = yearCells.find((c) => isSameDay(c.date, today));
        if (todayCell) {
          const xOffset = Math.max(0, todayCell.weekIndex * YEAR_COLUMN_WIDTH - 150);
          setTimeout(() => {
            yearScrollRef.current?.scrollTo({ x: xOffset, animated: true });
          }, 100);
        }
      } else {
        setTimeout(() => {
          yearScrollRef.current?.scrollTo({ x: 0, animated: false });
        }, 100);
      }
    }
  }, [viewMode, yearAnchorDate, yearCells]);

  const handlePrevWeek = () => {
    triggerHaptic('light');
    const d = new Date(weekAnchorDate);
    d.setDate(d.getDate() - 7);
    setWeekAnchorDate(d);
  };
  const handleNextWeek = () => {
    triggerHaptic('light');
    const d = new Date(weekAnchorDate);
    d.setDate(d.getDate() + 7);
    setWeekAnchorDate(d);
  };
  const handlePrevMonth = () => {
    triggerHaptic('light');
    setMonthAnchorDate(shiftMonth(monthAnchorDate, -1));
  };
  const handleNextMonth = () => {
    triggerHaptic('light');
    setMonthAnchorDate(shiftMonth(monthAnchorDate, 1));
  };
  const handlePrevYear = () => {
    triggerHaptic('light');
    const d = new Date(yearAnchorDate);
    d.setFullYear(d.getFullYear() - 1);
    setYearAnchorDate(d);
  };
  const handleNextYear = () => {
    triggerHaptic('light');
    const d = new Date(yearAnchorDate);
    d.setFullYear(d.getFullYear() + 1);
    setYearAnchorDate(d);
  };

  const handleOpenDayHistory = (date: Date) => {
    setSelectedDate(date);
    triggerHaptic('selection');
    setIsSheetVisible(true);
  };

  const getRateColor = (rate: number) => {
    if (rate === 1) return theme.colors.success;
    return rate > 0 ? theme.colors.warning : theme.colors.danger;
  };

  const selectedDateString = getLocalDateString(selectedDate);
  const selectedDayStats = React.useMemo(
    () => appActions.getDayStats(selectedDateString),
    [selectedDateString],
  );

  const renderNav = (label: string, unit: string, onPrev: () => void, onNext: () => void) => (
    <View style={styles.navHeader}>
      <IconButton icon="◀" label={`Previous ${unit}`} onPress={onPrev} hapticFeedback="none" />
      <Typography variant="bodyBold" style={styles.navLabel}>
        {label}
      </Typography>
      <IconButton icon="▶" label={`Next ${unit}`} onPress={onNext} hapticFeedback="none" />
    </View>
  );

  const renderLegend = () => (
    <View style={styles.legend}>
      {[
        { label: 'ALL DONE', color: theme.colors.success },
        { label: 'SOME', color: theme.colors.warning },
        { label: 'MISSED', color: theme.colors.danger },
      ].map(({ label, color }) => (
        <View key={label} style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: color }]} />
          <Typography variant="mono" style={styles.legendText}>
            {label}
          </Typography>
        </View>
      ))}
    </View>
  );

  // ── Insights Section ──
  const renderInsights = () => {
    if (insights.length === 0) return null;
    return (
      <View style={styles.insightsContainer}>
        <SectionLabel label="INSIGHTS" />
        {insights.map((insight, idx) => {
          const textColor = insight.type === 'neutral' ? undefined : theme.colors.onAccent;
          return (
            <BrutalistCard
              key={idx}
              accentColor={
                insight.type === 'positive'
                  ? theme.colors.success
                  : insight.type === 'warning'
                    ? theme.colors.warning
                    : undefined
              }
            >
              <View style={styles.insightRow}>
                <EmojiTile emoji={insight.emoji} size={40} />
                <View style={styles.insightTextContent}>
                  <Typography variant="bodyBold" color={textColor}>
                    {insight.title}
                  </Typography>
                  <Typography
                    style={[styles.insightDescription, textColor && { color: textColor }]}
                  >
                    {insight.description}
                  </Typography>
                </View>
              </View>
            </BrutalistCard>
          );
        })}
      </View>
    );
  };

  // ── Week View ──
  const renderWeekView = () => {
    const firstDay = weekCells[0]?.date;
    const lastDay = weekCells[6]?.date;
    const rangeLabel =
      firstDay && lastDay
        ? `${getMonthShortName(firstDay)} ${firstDay.getDate()} – ${getMonthShortName(lastDay)} ${lastDay.getDate()}, ${lastDay.getFullYear()}`
        : 'WEEK VIEW';

    return (
      <View style={styles.viewSection}>
        {renderNav(rangeLabel, 'week', handlePrevWeek, handleNextWeek)}

        {/* Day strip */}
        <View style={styles.weekStrip}>
          {weekCells.map((cell, idx) => {
            const isToday = isSameDay(cell.date, today);
            const { total, rate } = appActions.getDayStats(cell.dateString);
            return (
              <PressableScale
                key={cell.dateString}
                onPress={() => handleOpenDayHistory(cell.date)}
                style={[
                  styles.weekDayCell,
                  isToday && styles.weekDayCellToday,
                  idx > 0 && styles.weekDayCellSeparator,
                ]}
              >
                <Typography
                  variant="caption"
                  style={[styles.weekDayLabel, isToday && styles.weekDayTextToday]}
                >
                  {cell.dayName.substring(0, 1)}
                </Typography>
                <Typography
                  variant="bodyBold"
                  style={[styles.weekDateLabel, isToday && styles.weekDayTextToday]}
                >
                  {cell.dayNumber}
                </Typography>
                <View
                  style={[
                    styles.weekStatusIndicator,
                    total > 0 && { backgroundColor: getRateColor(rate) },
                  ]}
                />
              </PressableScale>
            );
          })}
        </View>

        <Typography variant="caption" style={styles.infoText}>
          💡 Tap a day to see its habit list.
        </Typography>

        {/* Weekly bar chart */}
        <View style={styles.chartContainer}>
          <Typography variant="h3" uppercase style={styles.chartTitle}>
            Completion Rates
          </Typography>
          <View style={styles.chartRow}>
            {weekCells.map((cell) => {
              const { total, rate } = appActions.getDayStats(cell.dateString);
              return (
                <PressableScale
                  key={cell.dateString}
                  onPress={() => handleOpenDayHistory(cell.date)}
                  style={styles.chartBarWrapper}
                >
                  <Typography variant="mono" style={styles.chartPercentageText}>
                    {total > 0 ? `${Math.round(rate * 100)}%` : '–'}
                  </Typography>
                  <View style={styles.chartTrack}>
                    {total > 0 && (
                      <View
                        style={[
                          styles.chartBar,
                          // A missed day keeps a sliver, so it differs from a day with no habits
                          { height: `${Math.max(6, rate * 100)}%` },
                          { backgroundColor: getRateColor(rate) },
                          rate < 1 && styles.chartBarEdge,
                        ]}
                      />
                    )}
                  </View>
                  <Typography variant="mono" style={styles.chartBarLabel}>
                    {cell.dayName.substring(0, 1)}
                  </Typography>
                </PressableScale>
              );
            })}
          </View>
        </View>

        <BrutalistButton onPress={handleShare} style={{ marginTop: 24 }}>
          SHARE WEEK
        </BrutalistButton>
        {renderInsights()}
      </View>
    );
  };

  // ── Month View ──
  const renderMonthView = () => {
    const monthLabel = `${getMonthFullName(monthAnchorDate)} ${monthAnchorDate.getFullYear()}`;
    const monthWeeks = Array.from({ length: Math.ceil(monthCells.length / 7) }, (_, week) =>
      monthCells.slice(week * 7, week * 7 + 7),
    );
    const monthDays = monthCells
      .filter((c) => c.isCurrentMonth)
      .map((c) => getLocalDateString(c.date));

    const habitBreakdown = habits
      .map((habit) => {
        const history = appActions.getHabitHistory(habit.id, monthDays);
        const scheduledDays = history.filter((h) => h.isScheduled);
        const completedDaysCount = scheduledDays.filter((h) => h.completed).length;
        return {
          habit,
          scheduledCount: scheduledDays.length,
          completedCount: completedDaysCount,
          rate: scheduledDays.length > 0 ? completedDaysCount / scheduledDays.length : 0,
        };
      })
      .filter((b) => !b.habit.archivedAt || b.scheduledCount > 0);

    return (
      <View style={styles.viewSection}>
        {renderNav(monthLabel, 'month', handlePrevMonth, handleNextMonth)}

        {/* Weekday headers */}
        <View style={styles.calendarHeaderRow}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
            <View key={idx} style={styles.calendarHeaderCell}>
              <Typography variant="caption" style={styles.calendarHeaderCellText}>
                {day}
              </Typography>
            </View>
          ))}
        </View>

        {/* Grid */}
        <View style={styles.calendarGrid}>
          {monthWeeks.map((week, weekIdx) => (
            <View
              key={weekIdx}
              style={[styles.calendarRow, weekIdx > 0 && styles.calendarRowSeparator]}
            >
              {week.map((cell, idx) => {
                const isToday = isSameDay(cell.date, today);
                const { total, rate } = appActions.getDayStats(cell.dateString);
                let cellBg: string = theme.colors.card;
                if (!cell.isCurrentMonth) {
                  cellBg = theme.colors.paper;
                } else if (total > 0) {
                  if (rate === 1) cellBg = theme.colors.success;
                  else if (rate > 0) cellBg = theme.colors.warning;
                  else if (cell.date <= today) cellBg = theme.colors.danger;
                }
                const hasAccent = cell.isCurrentMonth && total > 0;
                const plainTextColor = cell.isCurrentMonth
                  ? theme.colors.text
                  : theme.colors.textMuted;
                return (
                  <PressableScale
                    key={`${cell.dateString}-${idx}`}
                    onPress={() => {
                      if (cell.isCurrentMonth) handleOpenDayHistory(cell.date);
                    }}
                    style={[
                      styles.calendarCell,
                      idx > 0 && styles.calendarCellSeparator,
                      { backgroundColor: cellBg },
                    ]}
                  >
                    {isToday && (
                      <View
                        style={[
                          styles.calendarToday,
                          { borderColor: hasAccent ? theme.colors.onAccent : theme.colors.text },
                        ]}
                      />
                    )}
                    <Typography
                      variant="mono"
                      color={hasAccent ? theme.colors.onAccent : plainTextColor}
                    >
                      {cell.dayNumber}
                    </Typography>
                  </PressableScale>
                );
              })}
            </View>
          ))}
        </View>

        <Typography variant="caption" style={styles.infoText}>
          💡 Tap a cell to see its habit list.
        </Typography>
        {renderLegend()}

        {/* Monthly breakdown */}
        <View style={styles.breakdownContainer}>
          <Typography variant="h3" uppercase style={styles.chartTitle}>
            Habit Breakdown
          </Typography>
          {habitBreakdown.map(({ habit, scheduledCount, completedCount, rate }) => {
            const percentage = Math.round(rate * 100);
            return (
              <View key={habit.id} style={styles.breakdownItem}>
                <View style={styles.breakdownTextRow}>
                  <Typography>{habit.emoji || '⚡'}</Typography>
                  <Typography
                    variant="bodyBold"
                    style={styles.breakdownHabitTitle}
                    numberOfLines={1}
                  >
                    {habit.title}
                  </Typography>
                  <Typography variant="mono" style={styles.breakdownFraction}>
                    {completedCount}/{scheduledCount} ({percentage}%)
                  </Typography>
                </View>
                <ProgressBar value={rate} color={getRateColor(rate)} height={14} />
              </View>
            );
          })}
        </View>
        {renderInsights()}
      </View>
    );
  };

  // ── Year View ──
  const renderYearView = () => {
    const yearLabel = yearAnchorDate.getFullYear().toString();

    const weeks: YearGridCell[][] = [];
    yearCells.forEach((cell) => {
      if (!weeks[cell.weekIndex]) weeks[cell.weekIndex] = [];
      weeks[cell.weekIndex].push(cell);
    });

    const monthLabels: { month: string; weekIndex: number }[] = [];
    let currentMonth = -1;
    yearCells.forEach((cell) => {
      if (cell.isCurrentYear && cell.date.getMonth() !== currentMonth) {
        currentMonth = cell.date.getMonth();
        monthLabels.push({ month: getMonthShortName(cell.date), weekIndex: cell.weekIndex });
      }
    });

    return (
      <View style={styles.viewSection}>
        {renderNav(yearLabel, 'year', handlePrevYear, handleNextYear)}

        <ScrollView
          ref={yearScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.yearScrollContent}
        >
          <View>
            <View style={styles.yearMonthsHeader}>
              {monthLabels.map((lbl, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.yearMonthLabelContainer,
                    { left: lbl.weekIndex * YEAR_COLUMN_WIDTH },
                  ]}
                >
                  <Typography variant="caption" style={styles.yearMonthLabel}>
                    {lbl.month}
                  </Typography>
                </View>
              ))}
            </View>

            <View style={styles.yearGridContainer}>
              <View style={styles.yearDayLabels}>
                {['M', '', 'W', '', 'F', '', ''].map((day, idx) => (
                  <View key={idx} style={styles.yearDayLabelCell}>
                    <Typography variant="caption" style={styles.yearDayLabelText}>
                      {day}
                    </Typography>
                  </View>
                ))}
              </View>

              <View style={styles.yearGrid}>
                {weeks.map((week, wIdx) => (
                  <View key={wIdx} style={styles.yearWeekCol}>
                    {week.map((cell, dIdx) => {
                      const isToday = isSameDay(cell.date, today);
                      const { total, rate } = appActions.getDayStats(cell.dateString);

                      let cellBg: string = theme.colors.control;
                      let cellOpacity = 1;

                      if (!cell.isCurrentYear) {
                        cellBg = theme.colors.background;
                        cellOpacity = 0.3;
                      } else if (total > 0) {
                        if (rate === 0) {
                          cellBg = theme.colors.danger;
                          cellOpacity = 0.4;
                        } else if (rate < 0.5) {
                          cellBg = theme.colors.warning;
                          cellOpacity = 0.6;
                        } else if (rate < 1) {
                          cellBg = theme.colors.warning;
                          cellOpacity = 1;
                        } else {
                          cellBg = theme.colors.success;
                          cellOpacity = 1;
                        }
                      }

                      return (
                        <PressableScale
                          key={cell.dateString}
                          onPress={() => handleOpenDayHistory(cell.date)}
                          style={[
                            styles.yearCell,
                            { backgroundColor: cellBg, opacity: cellOpacity },
                            isToday && styles.yearCellToday,
                          ]}
                        />
                      );
                    })}
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>

        <Typography variant="caption" style={styles.infoText}>
          💡 Tap a cell to see its habit list.
        </Typography>
        {renderLegend()}
        {renderInsights()}
      </View>
    );
  };

  // ── Bottom Sheet Details ──
  const renderSelectedDayDetails = () => (
    <View style={styles.detailsSection}>
      {selectedDayStats.total > 0 && (
        <View style={styles.detailsStatRow}>
          <Typography variant="mono" style={styles.detailsSubtitle}>
            {selectedDayStats.completed} / {selectedDayStats.total} HABITS COMPLETED
          </Typography>
        </View>
      )}
      {selectedDayStats.total === 0 ? (
        <BrutalistCard>
          <Typography variant="bodyBold" style={styles.emptyText}>
            NO HABITS SCHEDULED
          </Typography>
        </BrutalistCard>
      ) : (
        selectedDayStats.entries.map((entry) => (
          <ReadOnlyHabitItem key={entry.habitId} entry={entry} dateStr={selectedDateString} />
        ))
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader title="ANALYTICS" subtitle="YOUR HABIT PROGRESS" />

      {habits.length === 0 ? (
        <EmptyState
          emoji="📊"
          title="No Data Yet"
          description="Start tracking your daily habits to see analytics, streaks, and progress charts here."
          ctaLabel="SET UP HABITS ➔"
          onCtaPress={() => router.push('/editor?tab=engine')}
        />
      ) : (
        <>
          <SegmentedControl
            options={VIEW_MODES}
            value={viewMode}
            onChange={setViewMode}
            style={styles.switcher}
          />

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={false}
          >
            {viewMode === 'week'
              ? renderWeekView()
              : viewMode === 'month'
                ? renderMonthView()
                : renderYearView()}
          </ScrollView>
        </>
      )}

      <BrutalistBottomSheet
        visible={isSheetVisible}
        onClose={() => setIsSheetVisible(false)}
        title={
          getDayName(selectedDate) +
          ', ' +
          getMonthShortName(selectedDate) +
          ' ' +
          selectedDate.getDate()
        }
      >
        {renderSelectedDayDetails()}
      </BrutalistBottomSheet>

      <View style={styles.hiddenCaptureContainer} pointerEvents="none">
        <ViewShot ref={shareRef} options={{ format: 'png', quality: 1 }}>
          <WeeklySummaryCard weekAnchorDate={weekAnchorDate} />
        </ViewShot>
      </View>
    </View>
  );
});

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: theme.colors.background,
  },
  switcher: { marginBottom: 4 },
  scrollView: { flex: 1 },
  scrollViewContent: { paddingTop: 12, paddingBottom: 32 },
  viewSection: {},
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navLabel: { textAlign: 'center' },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
    overflow: 'hidden',
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 8,
  },
  weekDayCellSeparator: { borderLeftWidth: 2, borderColor: theme.colors.border },
  weekDayCellToday: { backgroundColor: theme.colors.text },
  weekDayTextToday: { color: theme.colors.background },
  weekDayLabel: { fontFamily: theme.fonts.heading, color: theme.colors.textMuted },
  weekDateLabel: { fontSize: 16, fontFamily: theme.fonts.heading, marginBottom: 6 },
  weekStatusIndicator: {
    alignSelf: 'stretch',
    height: 10,
    borderTopWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  infoText: {
    marginTop: 8,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  chartContainer: {
    marginTop: 20,
    padding: 14,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
  },
  chartTitle: { marginBottom: 12 },
  chartRow: { flexDirection: 'row', gap: 6 },
  chartBarWrapper: { flex: 1, alignItems: 'stretch' },
  chartPercentageText: {
    fontSize: 11,
    textAlign: 'center',
    marginHorizontal: -6, // "100%" is wider than its column on small phones
    marginBottom: 4,
  },
  chartTrack: {
    height: 104,
    justifyContent: 'flex-end',
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 2,
    backgroundColor: theme.colors.background,
    overflow: 'hidden',
  },
  chartBar: { borderColor: theme.colors.border },
  chartBarEdge: { borderTopWidth: 2 },
  chartBarLabel: { fontSize: 12, marginTop: 4, textAlign: 'center' },
  calendarHeaderRow: { flexDirection: 'row', marginBottom: 6 },
  calendarHeaderCell: { width: '14.285%', alignItems: 'center', justifyContent: 'center' },
  calendarHeaderCellText: { fontFamily: theme.fonts.heading, color: theme.colors.textMuted },
  calendarGrid: {
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    overflow: 'hidden',
  },
  calendarRow: { flexDirection: 'row' },
  calendarRowSeparator: { borderTopWidth: 2, borderColor: theme.colors.border },
  calendarCell: {
    flex: 1,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarCellSeparator: { borderLeftWidth: 2, borderColor: theme.colors.border },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 8,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSwatch: {
    width: 14,
    height: 14,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 2,
  },
  legendText: { fontSize: 12 },
  calendarToday: { position: 'absolute', inset: 2, borderWidth: 2.5, borderRadius: 2 },
  breakdownContainer: {
    marginTop: 20,
    padding: 14,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
  },
  breakdownItem: { marginBottom: 14, gap: 4 },
  breakdownTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  breakdownHabitTitle: { fontSize: 13, flex: 1 },
  breakdownFraction: { fontSize: 12 },
  detailsSection: { minHeight: 100 },
  detailsStatRow: { marginBottom: 6 },
  detailsSubtitle: { color: theme.colors.textMuted },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemDetail: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  textContainer: { flex: 1, justifyContent: 'center' },
  emptyText: { color: theme.colors.textMuted, textAlign: 'center' },
  yearScrollContent: { paddingBottom: 8, paddingHorizontal: 4 },
  yearMonthsHeader: { height: 20, position: 'relative', marginLeft: 20 },
  yearMonthLabelContainer: { position: 'absolute', top: 0 },
  yearMonthLabel: { color: theme.colors.textMuted },
  yearGridContainer: { flexDirection: 'row' },
  yearDayLabels: { width: 16, marginRight: 4 },
  yearDayLabelCell: {
    height: YEAR_CELL,
    marginBottom: YEAR_GAP,
    justifyContent: 'center',
    alignItems: 'center',
  },
  yearDayLabelText: { fontSize: 11, color: theme.colors.textMuted },
  yearGrid: { flexDirection: 'row', gap: YEAR_GAP },
  yearWeekCol: { flexDirection: 'column', gap: YEAR_GAP },
  yearCell: {
    width: YEAR_CELL,
    height: YEAR_CELL,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 2,
  },
  yearCellToday: {
    borderWidth: 2,
    borderColor: theme.colors.text,
  },
  hiddenCaptureContainer: {
    position: 'absolute',
    top: -10000,
    left: 0,
    opacity: 0,
  },
  insightsContainer: { marginTop: 16 },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  insightTextContent: {
    flex: 1,
    justifyContent: 'center',
  },
  insightDescription: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
}));
