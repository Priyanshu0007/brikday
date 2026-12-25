import React, { useRef, useState } from 'react';
import { Alert, Pressable, View, ScrollView, type ScrollViewInstance } from 'react-native';
import { observer } from '@legendapp/state/react';
import { habitTemplates$, appActions, ScheduleType } from '@/state/store';
import { useUnistyles } from 'react-native-unistyles';
import { Typography } from '@/ui/Typography';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { BrutalistInput } from '@/ui/BrutalistInput';
import { BrutalistBottomSheet } from '@/ui/BrutalistBottomSheet';
import { EmojiPicker } from '@/ui/EmojiPicker';
import {
  DEFAULT_CATEGORY_COLOR,
  getCategoryLabel,
  HABIT_CATEGORIES,
  withEmoji,
} from '@/constants/categories';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { triggerHaptic } from '@/ui/haptics';
import { DayPicker } from './DayPicker';
import { ConfirmDeleteSheet } from './ConfirmDeleteSheet';
import { EntityRow } from './EntityRow';
import { stylesheet } from './styles';

const DAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const SCHEDULE_OPTIONS = [
  { value: 'daily', label: 'EVERY DAY' },
  { value: 'alternate_days', label: 'OTHER DAYS' },
  { value: 'specific_days', label: 'CHOOSE DAYS' },
] as const;

const getScheduleLabel = (type: ScheduleType, days: number[] = []) => {
  if (type === 'alternate_days') return 'EVERY OTHER DAY';
  if (type === 'specific_days') return days.map((day) => DAY_LABELS[day]).join(', ');
  return 'EVERY DAY';
};

export const EngineEditor = observer(() => {
  const { theme } = useUnistyles();
  const habits = habitTemplates$.get()?.filter((h) => h && h.id && h.title && !h.archivedAt) || [];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const formScrollRef = useRef<ScrollViewInstance>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState<string | undefined>(undefined);
  const [scheduleType, setScheduleType] = useState<ScheduleType>('daily');
  const [specificDays, setSpecificDays] = useState<number[]>([]);
  const [category, setCategory] = useState<string>('');
  const [categoryColor, setCategoryColor] = useState<string>(DEFAULT_CATEGORY_COLOR);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');

  const handleEdit = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (habit) {
      setTitle(habit.title);
      setEmoji(habit.emoji);
      setScheduleType(habit.scheduleType);
      setSpecificDays(habit.specificDays || []);

      const cat = habit.category || '';
      const color = habit.categoryColor || DEFAULT_CATEGORY_COLOR;
      setCategory(cat);
      setCategoryColor(color);

      const isPredef = HABIT_CATEGORIES.some((p) => p.name === cat.toUpperCase());
      if (cat && !isPredef) {
        setIsCustomCategory(true);
        setCustomCategoryName(cat);
      } else {
        setIsCustomCategory(false);
        setCustomCategoryName('');
      }

      setEditingId(id);
      setIsAdding(false);
    }
  };

  const handleAdd = () => {
    setTitle('');
    setEmoji(undefined);
    setScheduleType('daily');
    setSpecificDays([]);
    setCategory('');
    setCategoryColor(DEFAULT_CATEGORY_COLOR);
    setIsCustomCategory(false);
    setCustomCategoryName('');
    setEditingId(null);
    setIsAdding(true);
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Name Needed', 'Please give this habit a name.');
      return;
    }
    if (scheduleType === 'specific_days' && specificDays.length === 0) {
      Alert.alert('No Days Selected', 'Please pick at least one day for this habit.');
      return;
    }

    const finalCategory = isCustomCategory
      ? customCategoryName.trim().toUpperCase()
      : category.toUpperCase();
    const finalColor = categoryColor;

    const updates = {
      title,
      emoji,
      scheduleType,
      specificDays,
      category: finalCategory || undefined,
      categoryColor: finalCategory ? finalColor : undefined,
    };

    if (isAdding) {
      appActions.addHabit(
        title,
        emoji,
        scheduleType,
        specificDays,
        Date.now(),
        updates.category,
        updates.categoryColor,
      );
    } else if (editingId) {
      appActions.updateHabit(editingId, updates);
    }
    setEditingId(null);
    setIsAdding(false);
  };

  const confirmDelete = (id: string) => {
    appActions.deleteHabit(id);
    setDeletingId(null);
  };

  return (
    <View style={{ flex: 1 }}>
      <BrutalistButton
        onPress={handleAdd}
        backgroundColor={theme.colors.success}
        style={{ marginBottom: 16 }}
      >
        + NEW HABIT
      </BrutalistButton>
      {habits.map((habit) => (
        <EntityRow
          key={habit.id}
          title={habit.title}
          detail={getScheduleLabel(habit.scheduleType, habit.specificDays)}
          emoji={habit.emoji || '⚡'}
          onEdit={() => handleEdit(habit.id)}
          onDelete={() => setDeletingId(habit.id)}
        >
          {habit.category ? (
            <View
              style={[
                stylesheet.categoryBadge,
                { backgroundColor: habit.categoryColor || DEFAULT_CATEGORY_COLOR },
              ]}
            >
              <Typography variant="bodyBold" style={stylesheet.categoryBadgeText}>
                {getCategoryLabel(habit.category)}
              </Typography>
            </View>
          ) : null}
        </EntityRow>
      ))}

      <BrutalistBottomSheet
        visible={isAdding || editingId !== null}
        onClose={() => {
          setEditingId(null);
          setIsAdding(false);
        }}
        title={isAdding ? 'NEW HABIT' : 'EDIT HABIT'}
        scrollableRef={formScrollRef}
        footer={
          <BrutalistButton onPress={handleSave} backgroundColor={theme.colors.success}>
            SAVE
          </BrutalistButton>
        }
      >
        <ScrollView
          ref={formScrollRef}
          contentContainerStyle={stylesheet.formContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BrutalistInput
            label="HABIT NAME"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. 100 PUSHUPS"
          />

          <Typography variant="bodyBold" style={stylesheet.fieldLabel}>
            EMOJI ICON
          </Typography>
          <EmojiPicker selectedEmoji={emoji} onSelect={setEmoji} />

          <Typography variant="bodyBold" style={stylesheet.fieldLabel}>
            CATEGORY
          </Typography>
          <View style={stylesheet.categoryGrid}>
            {HABIT_CATEGORIES.map((cat) => (
              <CategoryChip
                key={cat.name}
                label={withEmoji(cat.emoji, cat.name)}
                color={!isCustomCategory && category === cat.name ? cat.color : undefined}
                onPress={() => {
                  setIsCustomCategory(false);
                  setCategory(cat.name);
                  setCategoryColor(cat.color);
                }}
              />
            ))}
            <CategoryChip
              label={withEmoji('✏️', 'CUSTOM...')}
              color={isCustomCategory ? categoryColor : undefined}
              onPress={() => {
                setIsCustomCategory(true);
                if (!customCategoryName) {
                  setCategoryColor(HABIT_CATEGORIES[0].color);
                }
              }}
            />
          </View>

          {isCustomCategory && (
            <>
              <BrutalistInput
                label="CUSTOM CATEGORY NAME"
                value={customCategoryName}
                onChangeText={setCustomCategoryName}
                placeholder="e.g. MORNING ROUTINE"
              />
              <Typography variant="bodyBold" style={stylesheet.fieldLabel}>
                SELECT CATEGORY COLOR
              </Typography>
              <View style={stylesheet.colorRow}>
                {HABIT_CATEGORIES.map(({ name, color }) => (
                  <Pressable
                    key={color}
                    accessibilityRole="button"
                    accessibilityLabel={`${name} colour`}
                    accessibilityState={{ selected: categoryColor === color }}
                    style={[stylesheet.colorOption, { backgroundColor: color }]}
                    onPress={() => {
                      triggerHaptic('selection');
                      setCategoryColor(color);
                    }}
                  >
                    {categoryColor === color ? (
                      <Typography variant="bodyBold" color={theme.colors.onAccent}>
                        ✓
                      </Typography>
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </>
          )}

          <Typography variant="bodyBold" style={stylesheet.fieldLabel}>
            HOW OFTEN
          </Typography>
          <SegmentedControl
            options={SCHEDULE_OPTIONS}
            value={scheduleType}
            onChange={setScheduleType}
          />

          {scheduleType === 'specific_days' && (
            <>
              <Typography variant="bodyBold" style={stylesheet.fieldLabel}>
                SELECT DAYS
              </Typography>
              <DayPicker selectedDays={specificDays} onChange={setSpecificDays} />
            </>
          )}
        </ScrollView>
      </BrutalistBottomSheet>

      <ConfirmDeleteSheet
        visible={deletingId !== null}
        message="Are you sure you want to delete this habit? This action cannot be undone."
        onCancel={() => setDeletingId(null)}
        onConfirm={() => deletingId && confirmDelete(deletingId)}
      />
    </View>
  );
});

function CategoryChip({
  label,
  color,
  onPress,
}: {
  label: string;
  /** Set when selected */
  color?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!color }}
      style={[stylesheet.categoryChip, color ? { backgroundColor: color } : null]}
      onPress={() => {
        triggerHaptic('selection');
        onPress();
      }}
    >
      <Typography
        variant="bodyBold"
        style={[stylesheet.categoryChipText, !!color && stylesheet.categoryChipTextSelected]}
      >
        {label}
      </Typography>
    </Pressable>
  );
}
