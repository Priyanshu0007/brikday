/**
 * Unit tests for Brikday business logic.
 *
 * Tests cover:
 * - isHabitActiveOnDate() — schedule types (daily, alternate_days, specific_days)
 * - calculateStreak()     — consecutive day counting
 * - generateDailyLogIfMissing() — log creation with schedule respect
 * - toggleHabit()         — completion toggling with timestamp
 * - addSavingTransaction() — transaction appending and saved amount update
 */

import { mockStorage, mmkvInstance } from '../__mocks__/mmkvMock';

// ─── Imports under test ───────────────────────────────────────────────────

import { isHabitActiveOnDate, getLocalDateString } from '@/utils/date';
import { HabitTemplate, DailyLog } from '../types';
import { appActions } from '../actions';
import { todayLog$, logIndex$ } from '../slices/dailyLogSlice';
import { habitTemplates$ } from '../slices/habitsSlice';
import { blueprintState$ } from '../slices/blueprintSlice';
import { notificationState$ } from '../slices/notificationSlice';
import { userState$ } from '../slices/userSlice';
import { authState$ } from '../slices/authSlice';
import { migrateToLogSystem } from '../migration';
import * as notifications from '@/utils/notifications';
import { streak$ } from '../store';
import { vaultState$, vaultCelebration$ } from '../slices/vaultSlice';

// ─── Module mocks (must come before imports that depend on them) ──────────

// Mock react-native-mmkv so dailyLogSlice.ts resolves without native binaries
jest.mock('react-native-mmkv', () => ({
  createMMKV: (_opts?: { id?: string }) => mmkvInstance,
}));

// Mock the Legend State persistence plugin — no-op in tests
jest.mock('@legendapp/state/sync', () => ({
  syncObservable: jest.fn(),
}));

// Mock notification utils so actions.ts doesn't try to import expo-notifications
jest.mock('@/utils/notifications', () => ({
  cancelAllScheduled: jest.fn(),
  scheduleMorningReminder: jest.fn(),
  scheduleEveningRecap: jest.fn(),
  scheduleStreakAlert: jest.fn(),
  requestNotificationPermissions: jest.fn(async () => true),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────

/** Create a HabitTemplate with sensible defaults. */
function makeHabit(overrides: Partial<HabitTemplate> = {}): HabitTemplate {
  return {
    id: 'h_test_1',
    title: 'TEST HABIT',
    emoji: '✅',
    scheduleType: 'daily',
    specificDays: [],
    startDate: new Date('2026-01-01T00:00').getTime(),
    createdAt: new Date('2026-01-01T00:00').getTime(),
    ...overrides,
  };
}

/** Seed a DailyLog into mock MMKV storage. */
function seedLog(dateStr: string, log: DailyLog): void {
  mockStorage.set(`log:${dateStr}`, JSON.stringify(log));
}

/** Build a minimal DailyLog for a given date with all entries completed. */
function makeCompletedLog(dateStr: string, habitIds: string[] = ['h1']): DailyLog {
  return {
    date: dateStr,
    entries: habitIds.map((id) => ({
      habitId: id,
      title: 'HABIT',
      emoji: '✅',
      completed: true,
      completedAt: Date.now(),
    })),
    generatedAt: Date.now(),
  };
}

/** Build a DailyLog with some entries incomplete. */
function makePartialLog(
  dateStr: string,
  completedIds: string[],
  incompleteIds: string[],
): DailyLog {
  return {
    date: dateStr,
    entries: [
      ...completedIds.map((id) => ({
        habitId: id,
        title: 'HABIT',
        emoji: '✅',
        completed: true,
        completedAt: Date.now(),
      })),
      ...incompleteIds.map((id) => ({
        habitId: id,
        title: 'HABIT',
        emoji: '❌',
        completed: false,
        completedAt: undefined,
      })),
    ],
    generatedAt: Date.now(),
  };
}

/** Returns YYYY-MM-DD for N days ago from today. */
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return getLocalDateString(d);
}

// ─── Setup / Teardown ─────────────────────────────────────────────────────

beforeEach(() => {
  // Clear all MMKV data between tests
  mockStorage.clear();
  // Reset observables to clean state
  todayLog$.set(null);
  logIndex$.set([]);
  habitTemplates$.set([]);
  vaultState$.set([]);
  vaultCelebration$.set(null);
});

// ═══════════════════════════════════════════════════════════════════════════
// isHabitActiveOnDate()
// ═══════════════════════════════════════════════════════════════════════════

describe('isHabitActiveOnDate()', () => {
  const startDate = new Date('2026-06-01T00:00'); // a Monday

  test('daily schedule — returns true on any day after startDate', () => {
    const habit = makeHabit({ scheduleType: 'daily', startDate: startDate.getTime() });

    // Same day
    expect(isHabitActiveOnDate(habit, new Date('2026-06-01T00:00'))).toBe(true);
    // 10 days later
    expect(isHabitActiveOnDate(habit, new Date('2026-06-11T00:00'))).toBe(true);
    // 100 days later
    expect(isHabitActiveOnDate(habit, new Date('2026-09-09T00:00'))).toBe(true);
  });

  test('returns false before startDate', () => {
    const habit = makeHabit({ scheduleType: 'daily', startDate: startDate.getTime() });
    expect(isHabitActiveOnDate(habit, new Date('2026-05-31T00:00'))).toBe(false);
    expect(isHabitActiveOnDate(habit, new Date('2025-12-25'))).toBe(false);
  });

  test('returns false on/after archivedAt date', () => {
    const archiveDate = new Date('2026-06-10T00:00');
    const habit = makeHabit({
      scheduleType: 'daily',
      startDate: startDate.getTime(),
      archivedAt: archiveDate.getTime(),
    });
    // Day before archive — still active
    expect(isHabitActiveOnDate(habit, new Date('2026-06-09T00:00'))).toBe(true);
    // On archive date — no longer active
    expect(isHabitActiveOnDate(habit, new Date('2026-06-10T00:00'))).toBe(false);
    // After archive date
    expect(isHabitActiveOnDate(habit, new Date('2026-06-15T00:00'))).toBe(false);
  });

  test('alternate_days — true on even-day-offset, false on odd', () => {
    const habit = makeHabit({
      scheduleType: 'alternate_days',
      startDate: startDate.getTime(),
    });

    // Day 0 (start date itself) — even offset → active
    expect(isHabitActiveOnDate(habit, new Date('2026-06-01T00:00'))).toBe(true);
    // Day 1 — odd offset → inactive
    expect(isHabitActiveOnDate(habit, new Date('2026-06-02T00:00'))).toBe(false);
    // Day 2 — even → active
    expect(isHabitActiveOnDate(habit, new Date('2026-06-03T00:00'))).toBe(true);
    // Day 3 — odd → inactive
    expect(isHabitActiveOnDate(habit, new Date('2026-06-04T00:00'))).toBe(false);
  });

  test('specific_days — only active on matching weekdays', () => {
    // 2026-06-01 is a Monday (getDay() === 1)
    const habit = makeHabit({
      scheduleType: 'specific_days',
      specificDays: [1, 3, 5], // Mon, Wed, Fri
      startDate: startDate.getTime(),
    });

    // Monday 2026-06-01 → active
    expect(isHabitActiveOnDate(habit, new Date('2026-06-01T00:00'))).toBe(true);
    // Tuesday 2026-06-02 → inactive
    expect(isHabitActiveOnDate(habit, new Date('2026-06-02T00:00'))).toBe(false);
    // Wednesday 2026-06-03 → active
    expect(isHabitActiveOnDate(habit, new Date('2026-06-03T00:00'))).toBe(true);
    // Thursday 2026-06-04 → inactive
    expect(isHabitActiveOnDate(habit, new Date('2026-06-04T00:00'))).toBe(false);
    // Friday 2026-06-05 → active
    expect(isHabitActiveOnDate(habit, new Date('2026-06-05T00:00'))).toBe(true);
    // Saturday 2026-06-06 → inactive
    expect(isHabitActiveOnDate(habit, new Date(2026, 5, 6))).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// calculateStreak()
// ═══════════════════════════════════════════════════════════════════════════

describe('calculateStreak()', () => {
  test('returns 0 when no logs exist', () => {
    expect(appActions.calculateStreak()).toBe(0);
  });

  test('counts consecutive fully-completed days backwards from yesterday', () => {
    // Seed 3 consecutive completed days ending yesterday
    seedLog(daysAgo(1), makeCompletedLog(daysAgo(1)));
    seedLog(daysAgo(2), makeCompletedLog(daysAgo(2)));
    seedLog(daysAgo(3), makeCompletedLog(daysAgo(3)));

    expect(appActions.calculateStreak()).toBe(3);
  });

  test('breaks streak on a day with incomplete entries', () => {
    // Yesterday: completed
    seedLog(daysAgo(1), makeCompletedLog(daysAgo(1)));
    // 2 days ago: partial (breaks streak)
    seedLog(daysAgo(2), makePartialLog(daysAgo(2), ['h1'], ['h2']));
    // 3 days ago: completed (doesn't count — streak is already broken)
    seedLog(daysAgo(3), makeCompletedLog(daysAgo(3)));

    expect(appActions.calculateStreak()).toBe(1);
  });

  test('a day with nothing scheduled neither breaks nor extends the streak', () => {
    seedLog(daysAgo(1), makeCompletedLog(daysAgo(1)));
    // 2 days ago: the day was started, but no habit was scheduled
    seedLog(daysAgo(2), { date: daysAgo(2), entries: [], generatedAt: Date.now() });
    seedLog(daysAgo(3), makeCompletedLog(daysAgo(3)));

    expect(appActions.calculateStreak()).toBe(2);
  });

  test('skips unscheduled days on which the app was never opened', () => {
    // Every other day, last scheduled yesterday
    const start = new Date();
    start.setDate(start.getDate() - 5);
    habitTemplates$.set([
      makeHabit({ id: 'h1', scheduleType: 'alternate_days', startDate: start.getTime() }),
    ]);
    [1, 3, 5].forEach((n) => seedLog(daysAgo(n), makeCompletedLog(daysAgo(n))));

    expect(appActions.calculateStreak()).toBe(3);
  });

  test('breaks on a scheduled day on which the app was never opened', () => {
    habitTemplates$.set([makeHabit({ id: 'h1' })]);
    [1, 3].forEach((n) => seedLog(daysAgo(n), makeCompletedLog(daysAgo(n))));

    expect(appActions.calculateStreak()).toBe(1);
  });

  test('a habit deleted since then still counts as scheduled on the day it was missed', () => {
    habitTemplates$.set([makeHabit({ id: 'h1', archivedAt: Date.now() })]);
    [1, 3].forEach((n) => seedLog(daysAgo(n), makeCompletedLog(daysAgo(n))));

    expect(appActions.calculateStreak()).toBe(1);
  });

  test('returns 0 when yesterday has no log', () => {
    // Only have a log from 2 days ago — gap at yesterday
    seedLog(daysAgo(2), makeCompletedLog(daysAgo(2)));

    expect(appActions.calculateStreak()).toBe(0);
  });

  test('counts today once every habit is done, and ignores today while in progress', () => {
    seedLog(daysAgo(1), makeCompletedLog(daysAgo(1)));
    const today = makePartialLog(daysAgo(0), ['h1'], ['h2']);
    seedLog(daysAgo(0), today);
    appActions.loadTodayLog();
    expect(appActions.calculateStreak()).toBe(1);

    appActions.toggleHabit('h2');
    expect(appActions.calculateStreak()).toBe(2);
  });

  test('streak$ updates when the last habit of the day is toggled', () => {
    seedLog(daysAgo(0), makePartialLog(daysAgo(0), [], ['h1']));
    appActions.loadTodayLog();
    const seen: number[] = [];
    const stop = streak$.onChange(({ value }) => seen.push(value));
    expect(streak$.get()).toBe(0);

    appActions.toggleHabit('h1');
    expect(streak$.get()).toBe(1);
    appActions.toggleHabit('h1');
    expect(streak$.get()).toBe(0);
    expect(seen).toEqual([1, 0]);
    stop();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// generateDailyLogIfMissing()
// ═══════════════════════════════════════════════════════════════════════════

describe('generateDailyLogIfMissing()', () => {
  const todayStr = getLocalDateString();

  test('creates a new log with correct active habits', () => {
    const habit = makeHabit({ id: 'h_gen_1', title: 'MEDITATE' });
    habitTemplates$.set([habit]);

    appActions.generateDailyLogIfMissing();

    const log = todayLog$.get();
    expect(log).not.toBeNull();
    expect(log!.date).toBe(todayStr);
    expect(log!.entries).toHaveLength(1);
    expect(log!.entries[0].habitId).toBe('h_gen_1');
    expect(log!.entries[0].title).toBe('MEDITATE');
    expect(log!.entries[0].completed).toBe(false);
  });

  test('respects specific_days schedule — excludes habits not scheduled today', () => {
    const today = new Date();
    const todayDow = today.getDay(); // 0-6

    // A habit scheduled ONLY on a different day of the week
    const otherDay = (todayDow + 3) % 7; // guaranteed to be a different day
    const excludedHabit = makeHabit({
      id: 'h_excluded',
      title: 'EXCLUDED',
      scheduleType: 'specific_days',
      specificDays: [otherDay],
    });

    // A daily habit that should always appear
    const includedHabit = makeHabit({
      id: 'h_included',
      title: 'INCLUDED',
      scheduleType: 'daily',
    });

    habitTemplates$.set([excludedHabit, includedHabit]);

    appActions.generateDailyLogIfMissing();

    const log = todayLog$.get();
    expect(log!.entries).toHaveLength(1);
    expect(log!.entries[0].habitId).toBe('h_included');
  });

  test("doesn't duplicate — returns existing log if already present", () => {
    const existingLog: DailyLog = {
      date: todayStr,
      entries: [
        { habitId: 'h_existing', title: 'EXISTING', completed: true, completedAt: 12345 },
      ],
      generatedAt: 99999,
    };
    mockStorage.set(`log:${todayStr}`, JSON.stringify(existingLog));

    habitTemplates$.set([makeHabit({ id: 'h_new', title: 'NEW HABIT' })]);

    appActions.generateDailyLogIfMissing();

    // Should load the existing log, NOT create a new one
    const log = todayLog$.get();
    expect(log!.entries).toHaveLength(1);
    expect(log!.entries[0].habitId).toBe('h_existing');
    expect(log!.entries[0].completed).toBe(true);
  });

  test("adds today's date to logIndex$", () => {
    habitTemplates$.set([makeHabit()]);

    appActions.generateDailyLogIfMissing();

    const index = logIndex$.get();
    expect(index).toContain(todayStr);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// toggleHabit()
// ═══════════════════════════════════════════════════════════════════════════

describe('toggleHabit()', () => {
  const todayStr = getLocalDateString();

  beforeEach(() => {
    // Set up a log with one incomplete habit
    const log: DailyLog = {
      date: todayStr,
      entries: [
        { habitId: 'h_toggle', title: 'TOGGLE ME', completed: false, completedAt: undefined },
      ],
      generatedAt: Date.now(),
    };
    todayLog$.set(log);
    mockStorage.set(`log:${todayStr}`, JSON.stringify(log));
  });

  test('flips completed from false → true and sets completedAt', () => {
    appActions.toggleHabit('h_toggle');

    const log = todayLog$.get();
    expect(log!.entries[0].completed).toBe(true);
    expect(log!.entries[0].completedAt).toBeDefined();
    expect(typeof log!.entries[0].completedAt).toBe('number');
  });

  test('flips completed from true → false and clears completedAt', () => {
    // First toggle: false → true
    appActions.toggleHabit('h_toggle');
    // Second toggle: true → false
    appActions.toggleHabit('h_toggle');

    const log = todayLog$.get();
    expect(log!.entries[0].completed).toBe(false);
    expect(log!.entries[0].completedAt).toBeUndefined();
  });

  test('persists updated log to MMKV storage', () => {
    appActions.toggleHabit('h_toggle');

    const stored = mockStorage.get(`log:${todayStr}`);
    expect(stored).toBeDefined();
    const parsed: DailyLog = JSON.parse(stored!);
    expect(parsed.entries[0].completed).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// addSavingTransaction()
// ═══════════════════════════════════════════════════════════════════════════

describe('addSavingTransaction()', () => {
  beforeEach(() => {
    vaultState$.set([
      {
        id: 'v_test_1',
        title: 'VACATION FUND',
        target: 1000,
        saved: 200,
        transactions: [],
      },
    ]);
  });

  test('appends transaction to the goal', () => {
    appActions.addSavingTransaction('v_test_1', 100, 'Freelance', 'Logo project');

    const goal = vaultState$.get()[0];
    expect(goal.transactions).toHaveLength(1);
    expect(goal.transactions![0].amount).toBe(100);
    expect(goal.transactions![0].source).toBe('Freelance');
    expect(goal.transactions![0].comment).toBe('Logo project');
    expect(goal.transactions![0].id).toBeDefined();
  });

  test('increments saved amount by the transaction amount', () => {
    appActions.addSavingTransaction('v_test_1', 150, 'Salary', 'Monthly');

    const goal = vaultState$.get()[0];
    expect(goal.saved).toBe(350); // 200 + 150
  });

  test('triggers vaultCelebration$ when saved crosses target', () => {
    // Need 800 more to reach 1000 target (currently at 200)
    appActions.addSavingTransaction('v_test_1', 800, 'Bonus', 'Year-end');

    const celebration = vaultCelebration$.get();
    expect(celebration).not.toBeNull();
    expect(celebration!.goalId).toBe('v_test_1');
    expect(celebration!.title).toBe('VACATION FUND');
  });

  test('does NOT trigger celebration when saved does not cross target', () => {
    appActions.addSavingTransaction('v_test_1', 50, 'Tips', 'Coffee tips');

    const celebration = vaultCelebration$.get();
    expect(celebration).toBeNull();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// updateHabit()
// ═══════════════════════════════════════════════════════════════════════════

describe('updateHabit()', () => {
  const otherDay = (new Date().getDay() + 3) % 7;

  test('ignores an empty title instead of making the habit disappear', () => {
    habitTemplates$.set([makeHabit({ id: 'h1', title: 'READ' })]);
    appActions.updateHabit('h1', { title: '   ' });
    expect(habitTemplates$.get()[0].title).toBe('READ');
  });

  test('can clear the category', () => {
    habitTemplates$.set([makeHabit({ id: 'h1', category: 'WORK', categoryColor: '#FFF' })]);
    appActions.updateHabit('h1', { category: undefined, categoryColor: undefined });
    expect(habitTemplates$.get()[0].category).toBeUndefined();
    expect(habitTemplates$.get()[0].categoryColor).toBeUndefined();
  });

  test("adds the habit to today's log when its new schedule includes today", () => {
    habitTemplates$.set([
      makeHabit({ id: 'h1', scheduleType: 'specific_days', specificDays: [otherDay] }),
    ]);
    appActions.generateDailyLogIfMissing();
    expect(todayLog$.get()!.entries).toHaveLength(0);

    appActions.updateHabit('h1', { scheduleType: 'daily' });
    expect(todayLog$.get()!.entries.map((e) => e.habitId)).toEqual(['h1']);
    expect(JSON.parse(mockStorage.get(`log:${daysAgo(0)}`)!).entries).toHaveLength(1);
  });

  test("drops an unfinished habit from today's log when it is no longer scheduled today", () => {
    habitTemplates$.set([makeHabit({ id: 'h1' }), makeHabit({ id: 'h2' })]);
    appActions.generateDailyLogIfMissing();
    appActions.toggleHabit('h2');

    const elsewhere = { scheduleType: 'specific_days' as const, specificDays: [otherDay] };
    appActions.updateHabit('h1', elsewhere);
    appActions.updateHabit('h2', elsewhere);
    // h2 was already completed today, so its record is kept
    expect(todayLog$.get()!.entries.map((e) => e.habitId)).toEqual(['h2']);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Goal and project editing
// ═══════════════════════════════════════════════════════════════════════════

describe('updateVaultGoal() / updateProject()', () => {
  test('a goal keeps its name and target when given blank or non-positive values', () => {
    vaultState$.set([{ id: 'v1', title: 'BIKE', target: 100, saved: 0, transactions: [] }]);
    appActions.updateVaultGoal('v1', { title: ' ', target: 0 });
    expect(vaultState$.get()[0]).toMatchObject({ title: 'BIKE', target: 100 });
  });

  test('a project keeps its name when blank and falls back to GENERAL for a blank category', () => {
    blueprintState$.set([{ id: 'p1', title: 'APP', category: 'WORK', neglected: false }]);
    appActions.updateProject('p1', { title: ' ', category: ' ' });
    expect(blueprintState$.get()[0]).toMatchObject({ title: 'APP', category: 'GENERAL' });
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// generateInsights()
// ═══════════════════════════════════════════════════════════════════════════

describe('generateInsights()', () => {
  const onFire = () => appActions.generateInsights().find((i) => i.title === 'ON FIRE');

  test("a habit's streak continues across days it was not scheduled", () => {
    habitTemplates$.set([makeHabit({ id: 'alt', title: 'RUN', scheduleType: 'alternate_days' })]);
    for (let i = 1; i <= 6; i++) {
      seedLog(daysAgo(i), makeCompletedLog(daysAgo(i), i % 2 ? ['alt'] : ['other']));
    }
    expect(onFire()?.description).toContain('3-day streak');
  });

  test("a habit's streak skips unscheduled days without a log", () => {
    const start = new Date();
    start.setDate(start.getDate() - 5);
    habitTemplates$.set([
      makeHabit({ id: 'alt', scheduleType: 'alternate_days', startDate: start.getTime() }),
    ]);
    [1, 3, 5].forEach((n) => seedLog(daysAgo(n), makeCompletedLog(daysAgo(n), ['alt'])));
    expect(onFire()?.description).toContain('3-day streak');
  });

  test('does not warn about deleted habits', () => {
    habitTemplates$.set([makeHabit({ id: 'gone', archivedAt: Date.now() })]);
    seedLog(daysAgo(8), makeCompletedLog(daysAgo(8), ['gone']));
    seedLog(daysAgo(1), makePartialLog(daysAgo(1), [], ['gone']));
    expect(appActions.generateInsights().some((i) => i.title === 'DECLINING')).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Notifications
// ═══════════════════════════════════════════════════════════════════════════

describe('notifications', () => {
  const mocked = jest.mocked(notifications);
  const off = {
    morningReminder: { enabled: false, hour: 7, minute: 0 },
    eveningRecap: { enabled: false, hour: 20, minute: 0 },
    streakAlert: { enabled: false },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    notificationState$.set(structuredClone(off));
  });

  test('rapid changes never leave the same reminder scheduled twice', async () => {
    let pending = 0;
    const tick = () => new Promise<void>((r) => setTimeout(r, 1));
    mocked.cancelAllScheduled.mockImplementation(async () => {
      await tick();
      pending = 0;
    });
    mocked.scheduleMorningReminder.mockImplementation(async () => {
      await tick();
      pending++;
    });

    await Promise.all(
      [1, 2, 3].map((hour) =>
        appActions.updateNotificationSettings({
          morningReminder: { enabled: true, hour, minute: 0 },
        }),
      ),
    );
    expect(pending).toBe(1);
    expect(mocked.scheduleMorningReminder).toHaveBeenLastCalledWith(3, 0);
  });

  test('a scheduling failure does not trap the user in onboarding', async () => {
    mocked.scheduleMorningReminder.mockRejectedValueOnce(new Error('denied'));
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    authState$.status.set('onboarding');
    await appActions.completeOnboardingV2({
      username: 'A',
      avatarEmoji: '🦊',
      currencyCode: 'USD',
      selectedHabits: [],
      customHabits: [{ title: 'x', emoji: '✨' }],
      theme: 'dark',
      notificationsEnabled: true,
      morningReminderHour: 7,
      morningReminderMinute: 0,
    });
    expect(authState$.status.get()).toBe('authenticated');
    expect(userState$.avatarEmoji.get()).toBe('🦊');
  });

  /** Days (0 = today) for which the last scheduled streak alerts fire. */
  const alertDays = () => {
    const dates: Date[] = mocked.scheduleStreakAlert.mock.lastCall?.[0] ?? [];
    return [0, 1, 2, 3, 4, 5, 6].filter((n) =>
      dates.some((date) => getLocalDateString(date) === daysAgo(-n)),
    );
  };

  test("finishing every habit cancels tonight's streak alert", async () => {
    notificationState$.streakAlert.enabled.set(true);
    habitTemplates$.set([makeHabit({ id: 'h1' })]);
    appActions.generateDailyLogIfMissing();

    appActions.toggleHabit('h1');
    await appActions.rescheduleNotifications();
    expect(alertDays()).toEqual([1, 2, 3, 4, 5, 6]);

    appActions.toggleHabit('h1');
    await appActions.rescheduleNotifications();
    expect(alertDays()).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  test('the streak alert leaves out days with nothing scheduled', async () => {
    notificationState$.streakAlert.enabled.set(true);
    habitTemplates$.set([
      makeHabit({ id: 'h1', scheduleType: 'alternate_days', startDate: Date.now() }),
    ]);
    await appActions.rescheduleNotifications();
    expect(alertDays()).toEqual([0, 2, 4, 6]);
  });

  /** Lets rescheduling that an action started in the background finish. */
  const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

  test('adding or deleting a habit updates the streak alert', async () => {
    notificationState$.streakAlert.enabled.set(true);
    await appActions.rescheduleNotifications();
    expect(alertDays()).toEqual([]);

    appActions.addHabit('NEW');
    await settle();
    expect(alertDays()).toEqual([0, 1, 2, 3, 4, 5, 6]);

    appActions.deleteHabit(habitTemplates$.peek()[0].id);
    await settle();
    expect(alertDays()).toEqual([]);
  });

  test('logging out stops reminders, and logging in brings them back', async () => {
    notificationState$.morningReminder.set({ enabled: true, hour: 7, minute: 0 });
    mocked.scheduleMorningReminder.mockClear();
    mocked.cancelAllScheduled.mockClear();

    appActions.logout();
    await settle();
    expect(mocked.cancelAllScheduled).toHaveBeenCalled();
    expect(mocked.scheduleMorningReminder).not.toHaveBeenCalled();

    appActions.login('ME');
    await settle();
    expect(mocked.scheduleMorningReminder).toHaveBeenCalledWith(7, 0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// migrateToLogSystem()
// ═══════════════════════════════════════════════════════════════════════════

describe('migrateToLogSystem()', () => {
  test('migrated habits are visible immediately, without an app restart', () => {
    mockStorage.set(
      'habitsState',
      JSON.stringify([makeHabit({ id: 'old', startDate: Date.now() - 2 * 86400000 })]),
    );
    migrateToLogSystem();
    expect(habitTemplates$.get().map((h) => h.id)).toEqual(['old']);
    expect(logIndex$.get()).toContain(daysAgo(1));
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// logout() / login()
// ═══════════════════════════════════════════════════════════════════════════

describe('logout() and login()', () => {
  test('keep all data on the device', () => {
    authState$.status.set('authenticated');
    userState$.username.set('ME');
    habitTemplates$.set([makeHabit()]);
    appActions.generateDailyLogIfMissing();
    appActions.toggleHabit('h_test_1');

    appActions.logout();
    expect(authState$.status.get()).toBe('login');

    appActions.login('  ME AGAIN ');
    expect(authState$.status.get()).toBe('authenticated');
    expect(userState$.username.get()).toBe('ME AGAIN');
    expect(habitTemplates$.peek()).toHaveLength(1);
    expect(appActions.calculateStreak()).toBe(1);
  });
});
