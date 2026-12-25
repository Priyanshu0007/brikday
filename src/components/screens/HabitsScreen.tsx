import { BrickWall } from '@/components/ui/BrickWall';
import { getCategoryLabel } from '@/constants/categories';
import { appActions, habitTemplates$, today$, todayLog$ } from '@/state/store';
import { BrutalistBottomSheet } from '@/ui/BrutalistBottomSheet';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { BrutalistCard } from '@/ui/BrutalistCard';
import { BrutalistInput } from '@/ui/BrutalistInput';
import { Checkbox } from '@/ui/Checkbox';
import { ConfettiOverlay } from '@/ui/ConfettiOverlay';
import { EmojiTile } from '@/ui/EmojiTile';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { SectionLabel } from '@/ui/SectionLabel';
import { StrikethroughText } from '@/ui/StrikethroughText';
import { Typography } from '@/ui/Typography';
import {
  getDayName,
  getMonthShortName,
  isHabitActiveOnDate,
  parseLocalDateString,
} from '@/utils/date';
import { observer } from '@legendapp/state/react';
import React from 'react';
import { RefreshControl, ScrollView, FlatList, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

const NOTE_BUTTON_WIDTH = 64;

const HabitItem = observer(
  ({
    habitId,
    onComplete,
    onAddNote,
  }: {
    habitId: string;
    onComplete?: () => void;
    onAddNote?: (id: string) => void;
  }) => {
    const entry = todayLog$.entries.find((e) => e.habitId.peek() === habitId);
    if (!entry) return null;

    const title = entry.title.get();
    const emoji = entry.emoji.get();
    const isCompleted = entry.completed.get();
    const note = entry.note.get();

    const date = today$.get();

    // neglected status only depends on yesterday, and is cleared when completed today
    const isNeglected = React.useMemo(
      () => appActions.isHabitNeglected(habitId) && !isCompleted,
      // eslint-disable-next-line react-hooks/exhaustive-deps -- `date` decides what "yesterday" is
      [habitId, isCompleted, date],
    );

    const { theme } = useUnistyles();

    const textColor = isCompleted ? theme.colors.onAccent : theme.colors.text;

    return (
      <View style={styles.cardSpacing}>
        <BrutalistCard
          accentColor={isCompleted ? theme.colors.success : undefined}
          neglected={isNeglected}
          style={{ marginVertical: 0 }}
          padding={12}
          onPress={() => {
            const wasCompleted = appActions.isAllCompletedToday();
            appActions.toggleHabit(habitId);
            if (!wasCompleted && appActions.isAllCompletedToday()) {
              onComplete?.();
            }
          }}
        >
          <View style={styles.itemRow}>
            <Checkbox checked={isCompleted} />
            <EmojiTile emoji={emoji || '⚡'} />

            <View style={styles.textContainer}>
              <StrikethroughText struck={isCompleted} color={textColor}>
                {title}
              </StrikethroughText>

              {isNeglected && (
                <Typography variant="caption" style={styles.itemDetail}>
                  ⚠️ You missed this yesterday.
                </Typography>
              )}
              {note ? (
                <Typography variant="caption" color={textColor} style={styles.itemDetail}>
                  {note}
                </Typography>
              ) : null}
            </View>
          </View>
        </BrutalistCard>

        {/* Next to the card, not inside it: the card's own press would swallow the tap */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={note ? 'Edit note' : 'Add note'}
          onPress={() => onAddNote?.(habitId)}
          style={({ pressed }) => [styles.noteButton, pressed && styles.noteButtonPressed]}
        >
          <Typography variant="mono" style={[styles.noteButtonText, { color: textColor }]}>
            {note ? '📝' : '+ NOTE'}
          </Typography>
        </Pressable>
      </View>
    );
  },
);

export const HabitsScreen = observer(function HabitsScreen() {
  const [showConfetti, setShowConfetti] = React.useState(false);
  const [selectedHabitForNote, setSelectedHabitForNote] = React.useState<string | null>(null);
  const [draftNote, setDraftNote] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  const [collapsedCategories, setCollapsedCategories] = React.useState<Record<string, boolean>>({});
  const log = todayLog$.get();

  const today = parseLocalDateString(today$.get());

  // Legend State mutates arrays in place, so their reference never changes. Memoizing on `log` or
  // `templates` would keep showing the old list after a habit is added, edited or deleted.
  const templates = habitTemplates$.get() || [];
  const activeToday = templates.filter(
    (t) => t && t.id && t.title && isHabitActiveOnDate(t, today) && !t.archivedAt,
  );

  const groupedEntries = (() => {
    if (!log) return [];

    const groups: Record<
      string,
      {
        category: string;
        color?: string;
        entries: typeof log.entries;
      }
    > = {};

    log.entries.forEach((entry) => {
      const template = templates.find((t) => t && t.id === entry.habitId);
      const category = template?.category || 'UNCATEGORIZED';
      const color = template?.category ? template.categoryColor : undefined;

      if (!groups[category]) {
        groups[category] = {
          category,
          color,
          entries: [],
        };
      }
      groups[category].entries.push(entry);
    });

    return Object.values(groups).sort((a, b) => {
      if (a.category === 'UNCATEGORIZED') return 1;
      if (b.category === 'UNCATEGORIZED') return -1;
      return a.category.localeCompare(b.category);
    });
  })();

  const todayStr = `${getDayName(today)} // ${getMonthShortName(today)} ${today.getDate()}`;

  const handleOpenNoteSheet = React.useCallback((habitId: string) => {
    const log = todayLog$.get();
    const entry = log?.entries.find((e) => e.habitId === habitId);
    setDraftNote(entry?.note || '');
    setSelectedHabitForNote(habitId);
  }, []);

  const handleSaveNote = () => {
    if (selectedHabitForNote) {
      appActions.addHabitNote(selectedHabitForNote, draftNote.trim());
      setSelectedHabitForNote(null);
    }
  };

  const { theme } = useUnistyles();

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    appActions.loadTodayLog();
    appActions.generateDailyLogIfMissing();
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const header = (
    <ScreenHeader
      title="HABITS"
      subtitle="YOUR DAILY HABITS"
      actionLabel="MANAGE"
      onActionPress={() => router.push('/editor?tab=engine')}
    />
  );

  return (
    <View style={styles.container}>
      <ConfettiOverlay isActive={showConfetti} onComplete={() => setShowConfetti(false)} />
      {!log ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
        >
          {header}
          <BrutalistCard>
            <View style={styles.newDayHeader}>
              <View style={styles.newDayBadge}>
                <Typography style={styles.newDayEmoji}>🧱</Typography>
              </View>
              <View style={styles.newDayTitle}>
                <Typography variant="mono" style={styles.newDayDate}>
                  {todayStr}
                </Typography>
                <Typography variant="h3" uppercase>
                  A New Day Begins
                </Typography>
              </View>
            </View>
            <Typography variant="body" style={styles.newDayDescription}>
              Ready to crush your goals today? Pull your latest habits and start tracking.
            </Typography>
            <BrutalistButton
              onPress={() => appActions.generateDailyLogIfMissing()}
              backgroundColor={theme.colors.success}
              size="lg"
            >
              START DAY ➔
            </BrutalistButton>
          </BrutalistCard>

          <View style={styles.preview}>
            <SectionLabel
              label={
                activeToday.length > 0
                  ? `TODAY'S BUILD LIST (${activeToday.length})`
                  : 'NO HABITS SCHEDULED'
              }
            />
            {activeToday.length > 0 ? (
              <View style={styles.previewGrid}>
                {activeToday.map((habit) => (
                  <View key={habit.id} style={styles.habitBadge}>
                    <Typography style={styles.habitBadgeEmoji}>{habit.emoji || '⚡'}</Typography>
                    <Typography variant="mono" style={styles.habitBadgeText} numberOfLines={1}>
                      {habit.title}
                    </Typography>
                  </View>
                ))}
              </View>
            ) : (
              <Typography variant="body" style={styles.newDayDescription}>
                {
                  "You don't have any habits scheduled for today. Add templates in settings or manage them!"
                }
              </Typography>
            )}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              {header}
              <BrickWall />
            </>
          }
          data={groupedEntries}
          keyExtractor={(group) => group.category}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.text}
              colors={[theme.colors.text]}
            />
          }
          renderItem={({ item: group }) => {
            const isCollapsed = !!collapsedCategories[group.category];
            const completedCount = group.entries.filter((e) => e.completed).length;
            const totalCount = group.entries.length;

            return (
              <View style={styles.categorySection}>
                <SectionLabel
                  label={getCategoryLabel(group.category)}
                  color={group.color}
                  status={`${completedCount}/${totalCount} DONE`}
                  collapsed={isCollapsed}
                  onPress={() => {
                    setCollapsedCategories((prev) => ({
                      ...prev,
                      [group.category]: !prev[group.category],
                    }));
                  }}
                />

                {!isCollapsed && (
                  <View>
                    {group.entries.map((entry) => (
                      <HabitItem
                        key={entry.habitId}
                        habitId={entry.habitId}
                        onComplete={() => setShowConfetti(true)}
                        onAddNote={handleOpenNoteSheet}
                      />
                    ))}
                  </View>
                )}
              </View>
            );
          }}
        />
      )}

      <BrutalistBottomSheet
        visible={!!selectedHabitForNote}
        onClose={() => setSelectedHabitForNote(null)}
        title="HABIT NOTE"
      >
        <View>
          <BrutalistInput
            multiline
            placeholder="Add some details..."
            value={draftNote}
            onChangeText={setDraftNote}
            style={{ minHeight: 80, textAlignVertical: 'top' }}
          />
          <BrutalistButton
            onPress={handleSaveNote}
            backgroundColor={theme.colors.success}
            style={{ marginTop: 16 }}
          >
            SAVE NOTE
          </BrutalistButton>
        </View>
      </BrutalistBottomSheet>
    </View>
  );
});

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  cardSpacing: {
    marginVertical: 6,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemDetail: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
  },
  noteButton: {
    position: 'absolute',
    top: 0,
    bottom: 4, // The card's shadow
    right: 4,
    width: NOTE_BUTTON_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteButtonPressed: {
    opacity: 0.5,
  },
  noteButtonText: {
    fontSize: 12,
  },
  textContainer: {
    flex: 1,
    marginRight: NOTE_BUTTON_WIDTH - 12,
    justifyContent: 'center',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  newDayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  newDayBadge: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.warning,
    boxShadow: theme.shadows.md,
  },
  newDayEmoji: {
    fontSize: 28,
  },
  newDayTitle: {
    flex: 1,
  },
  newDayDate: {
    color: theme.colors.textMuted,
  },
  newDayDescription: {
    marginTop: 14,
    marginBottom: 16,
  },
  preview: {
    marginTop: 12,
  },
  previewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  habitBadge: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.card,
  },
  habitBadgeEmoji: {
    fontSize: 14,
  },
  habitBadgeText: {
    flexShrink: 1,
  },
  categorySection: {
    marginBottom: 8,
  },
}));
