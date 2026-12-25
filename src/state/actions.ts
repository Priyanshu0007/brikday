import { authState$ } from './slices/authSlice';
import { userState$ } from './slices/userSlice';
import { habitTemplates$ } from './slices/habitsSlice';
import { today$, todayLog$, logIndex$, mmkvStorage, readLog } from './slices/dailyLogSlice';
import { vaultState$, vaultCelebration$ } from './slices/vaultSlice';
import { blueprintState$ } from './slices/blueprintSlice';
import { notificationState$ } from './slices/notificationSlice';
import { uiState$ } from './slices/uiSlice';
import {
  HabitTemplate,
  ScheduleType,
  SavingTransaction,
  VaultGoal,
  Project,
  DailyLog,
  DailyHabitEntry,
  Insight,
} from './types';
import { OnboardingHabitOption } from './hardcoded-data/onboarding-habits';
import {
  getLocalDateString,
  getWeekDates,
  isHabitActiveOnDate,
  parseLocalDateString,
} from '@/utils/date';
import {
  cancelAllScheduled,
  requestNotificationPermissions,
  scheduleMorningReminder,
  scheduleEveningRecap,
  scheduleStreakAlert,
} from '@/utils/notifications';

export interface OnboardingV2Config {
  username: string;
  avatarEmoji: string;
  currencyCode: string;
  selectedHabits: OnboardingHabitOption[];
  customHabits: { title: string; emoji: string }[];
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  morningReminderHour: number;
  morningReminderMinute: number;
}

// Reschedules run one after another; overlapping runs would schedule reminders twice
let notificationQueue: Promise<void> = Promise.resolve();

const isAnyHabitScheduled = (date: Date) =>
  (habitTemplates$.get() || []).some((t) => t && isHabitActiveOnDate(t, date));

const STREAK_ALERT_DAYS = 7;

/** The coming days on which the streak can break: something is scheduled and not all done yet. */
const getStreakAlertDays = (): Date[] => {
  const now = new Date();
  return Array.from(
    { length: STREAK_ALERT_DAYS },
    (_, day) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + day),
  ).filter((date, day) => {
    const log = day === 0 ? readLog(getLocalDateString(now)) : null;
    return log ? log.entries.some((e) => !e.completed) : isAnyHabitScheduled(date);
  });
};

// Days covered by the pending streak alerts, to reschedule only when they change
let scheduledAlertDays = '';

const syncStreakAlert = () => {
  if (!notificationState$.streakAlert.enabled.peek()) return;
  if (getStreakAlertDays().join() !== scheduledAlertDays) appActions.rescheduleNotifications();
};

/** Writes the in-memory log for today to storage and keeps the streak alert in sync. */
const persistTodayLog = () => {
  const log = todayLog$.get();
  if (!log) return;
  mmkvStorage.set(`log:${log.date}`, JSON.stringify(log));
  syncStreakAlert();
};

/** Adds or removes a habit in today's log after its details or schedule changed. */
const syncHabitWithTodayLog = (habit: HabitTemplate) => {
  const log = todayLog$.get();
  if (!log || log.date !== getLocalDateString()) return;

  const entryIndex = log.entries.findIndex((e) => e.habitId === habit.id);
  const isActive = isHabitActiveOnDate(habit, new Date());

  if (entryIndex === -1) {
    if (!isActive) return;
    const newEntry: DailyHabitEntry = {
      habitId: habit.id,
      title: habit.title,
      emoji: habit.emoji,
      completed: false,
      completedAt: undefined,
    };
    todayLog$.entries.push(newEntry);
  } else if (!isActive && !log.entries[entryIndex].completed) {
    todayLog$.entries.set(log.entries.filter((e) => e.habitId !== habit.id));
  } else {
    todayLog$.entries[entryIndex].title.set(habit.title);
    todayLog$.entries[entryIndex].emoji.set(habit.emoji);
  }
  persistTodayLog();
};

export const appActions = {
  completeOnboarding() {
    authState$.status.set('login');
  },
  async completeOnboardingV2(config: OnboardingV2Config) {
    // 1. Set user profile
    userState$.username.set(config.username.trim() || 'Builder');
    userState$.avatarEmoji.set(config.avatarEmoji);
    userState$.currencyCode.set(config.currencyCode);
    userState$.isLoggedIn.set(true);

    // 2. Set theme
    uiState$.theme.set(config.theme);

    // 3. Push selected habits as HabitTemplates
    const now = Date.now();
    const allHabits = [
      ...config.selectedHabits.map((h, i) => ({
        id: `h_ob_${now}_${i}`,
        title: h.title,
        emoji: h.emoji,
        category: h.category,
        categoryColor: h.categoryColor,
        scheduleType: h.scheduleType,
        specificDays: [] as number[],
        startDate: now,
        createdAt: now,
      })),
      ...config.customHabits.map((h, i) => ({
        id: `h_custom_${now}_${i}`,
        title: h.title.toUpperCase(),
        emoji: h.emoji,
        category: 'CUSTOM',
        categoryColor: '#94A3B8',
        scheduleType: 'daily' as const,
        specificDays: [] as number[],
        startDate: now,
        createdAt: now,
      })),
    ];
    habitTemplates$.set(allHabits);

    // 4. Configure notifications
    if (config.notificationsEnabled) {
      notificationState$.morningReminder.set({
        enabled: true,
        hour: config.morningReminderHour,
        minute: config.morningReminderMinute,
      });
    }

    // 5. Transition to authenticated (skip login)
    authState$.status.set('authenticated');

    // 6. Generate first daily log immediately
    this.generateDailyLogIfMissing();

    // 7. Ask for permission last, so notifications can never block entering the app
    if (config.notificationsEnabled) {
      if (await requestNotificationPermissions()) await this.rescheduleNotifications();
      else notificationState$.morningReminder.enabled.set(false);
    }
  },
  updateAvatarEmoji(emoji: string) {
    userState$.avatarEmoji.set(emoji);
  },
  login(username: string) {
    if (username.trim()) {
      userState$.username.set(username.trim());
    }
    userState$.isLoggedIn.set(true);
    authState$.status.set('authenticated');
    this.rescheduleNotifications();
  },
  /** Locks the app behind the login screen. All data stays on the device. */
  logout() {
    userState$.isLoggedIn.set(false);
    authState$.status.set('login');
    this.rescheduleNotifications();
  },
  loadTodayLog() {
    const todayStr = getLocalDateString();
    const isNewDay = today$.peek() !== todayStr;

    todayLog$.set(readLog(todayStr));
    today$.set(todayStr);

    if (isNewDay && notificationState$.streakAlert.enabled.peek()) {
      this.rescheduleNotifications();
    }
  },
  generateDailyLogIfMissing() {
    const todayStr = getLocalDateString();
    const logKey = `log:${todayStr}`;
    const existing = readLog(todayStr);

    if (existing) {
      todayLog$.set(existing);
    } else {
      const templates = habitTemplates$.get() || [];
      const activeHabits = templates.filter((t) => t && t.id && t.title && isHabitActiveOnDate(t, new Date()));

      const newLog: DailyLog = {
        date: todayStr,
        entries: activeHabits.map((h) => ({
          habitId: h.id,
          title: h.title,
          emoji: h.emoji,
          completed: false,
          completedAt: undefined,
        })),
        generatedAt: Date.now(),
      };

      mmkvStorage.set(logKey, JSON.stringify(newLog));
      todayLog$.set(newLog);

      const index = logIndex$.get() || [];
      if (!index.includes(todayStr)) {
        logIndex$.set([...index, todayStr]);
      }
    }
  },
  dismissStartDayPrompt() {
    uiState$.dismissedStartDayPromptForDate.set(getLocalDateString());
  },
  toggleHabit(id: string) {
    const todayStr = getLocalDateString();
    const currentLog = todayLog$.get();

    if (currentLog && currentLog.date === todayStr) {
      const entryIndex = currentLog.entries.findIndex((e) => e.habitId === id);
      if (entryIndex !== -1) {
        const completed = !currentLog.entries[entryIndex].completed;
        todayLog$.entries[entryIndex].completed.set(completed);
        todayLog$.entries[entryIndex].completedAt.set(completed ? Date.now() : undefined);
        persistTodayLog();
      }
    }
  },
  isAllCompletedToday(): boolean {
    const currentLog = todayLog$.get();
    if (!currentLog || currentLog.entries.length === 0) return false;

    const todayStr = getLocalDateString();
    if (currentLog.date !== todayStr) return false;

    return currentLog.entries.every((e) => e.completed);
  },
  addHabitNote(habitId: string, note: string) {
    const todayStr = getLocalDateString();
    const currentLog = todayLog$.get();

    if (currentLog && currentLog.date === todayStr) {
      const entryIndex = currentLog.entries.findIndex((e) => e.habitId === habitId);
      if (entryIndex !== -1) {
        todayLog$.entries[entryIndex].note.set(note);
        persistTodayLog();
      }
    }
  },
  addHabit(
    title: string,
    emoji?: string,
    scheduleType: ScheduleType = 'daily',
    specificDays: number[] = [],
    startDate: number = Date.now(),
    category?: string,
    categoryColor?: string,
  ) {
    if (!title.trim()) return;
    const newHabit: HabitTemplate = {
      id: `h_${Date.now()}`,
      title: title.trim().toUpperCase(),
      emoji,
      category,
      categoryColor,
      scheduleType,
      specificDays,
      startDate,
      createdAt: Date.now(),
    };
    habitTemplates$.push(newHabit);
    syncHabitWithTodayLog(newHabit);
    syncStreakAlert();
  },
  updateHabit(id: string, updates: Partial<Omit<HabitTemplate, 'id'>>) {
    const habit = habitTemplates$.find((h) => h.id.get() === id);
    if (habit) {
      const title = updates.title?.trim().toUpperCase();
      if (title) habit.title.set(title);
      if (updates.emoji !== undefined) habit.emoji.set(updates.emoji);
      if (updates.scheduleType !== undefined) habit.scheduleType.set(updates.scheduleType);
      if (updates.specificDays !== undefined) habit.specificDays.set(updates.specificDays);
      if (updates.startDate !== undefined) habit.startDate.set(updates.startDate);
      // `undefined` is meaningful here: it removes the category
      if ('category' in updates) habit.category.set(updates.category);
      if ('categoryColor' in updates) habit.categoryColor.set(updates.categoryColor);

      syncHabitWithTodayLog(habit.get());
      syncStreakAlert();
    }
  },
  deleteHabit(id: string) {
    const habit = habitTemplates$.find((h) => h.id.get() === id);
    if (habit) {
      habit.archivedAt.set(Date.now());
    }

    const todayStr = getLocalDateString();
    const currentLog = todayLog$.get();
    if (currentLog && currentLog.date === todayStr) {
      const entryIndex = currentLog.entries.findIndex((e) => e.habitId === id);
      if (entryIndex !== -1) {
        const newEntries = currentLog.entries.filter((e) => e.habitId !== id);
        todayLog$.entries.set(newEntries);
        persistTodayLog();
      }
    }
    syncStreakAlert();
  },
  isHabitNeglected(habitId: string): boolean {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    const yesterdayStr = getLocalDateString(date);

    const yesterdayLog = readLog(yesterdayStr);
    if (!yesterdayLog) return false;
    const entry = yesterdayLog.entries.find((e) => e.habitId === habitId);
    return entry ? !entry.completed : false;
  },
  /**
   * Consecutive days on which every scheduled habit was completed. Days with nothing scheduled
   * are skipped, and today counts once it is complete but never breaks a streak.
   */
  calculateStreak(): number {
    let streak = this.isAllCompletedToday() ? 1 : 0;
    const firstDay = Math.min(...(habitTemplates$.get() || []).map((t) => t?.startDate ?? Infinity));
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - 1);

    while (true) {
      const log = readLog(getLocalDateString(date));

      if (log) {
        if (log.entries.some((e) => !e.completed)) break;
        if (log.entries.length > 0) streak++;
      } else if (date.getTime() < firstDay || isAnyHabitScheduled(date)) {
        // Either there is no earlier history, or the app was not opened on a scheduled day
        break;
      }

      date.setDate(date.getDate() - 1);
    }

    return streak;
  },
  getDayStats(dateStr: string) {
    const log = readLog(dateStr);
    if (!log) return { completed: 0, total: 0, rate: 0, entries: [] };
    const completed = log.entries.filter((e) => e.completed).length;
    return {
      completed,
      total: log.entries.length,
      rate: log.entries.length > 0 ? completed / log.entries.length : 0,
      entries: log.entries,
    };
  },
  getHabitHistory(habitId: string, dateRange: string[]) {
    return dateRange.map((dateStr) => {
      const log = readLog(dateStr);
      if (!log) return { date: dateStr, completed: false, isScheduled: false };
      const entry = log.entries.find((e) => e.habitId === habitId);
      return {
        date: dateStr,
        completed: entry?.completed ?? false,
        isScheduled: !!entry,
      };
    });
  },
  updateVaultGoalSaved(id: string, saved: number) {
    const goal = vaultState$.find((g) => g.id.get() === id);
    if (goal) {
      goal.saved.set(saved);
    }
  },
  addSavingTransaction(goalId: string, amount: number, source: string, comment: string) {
    const goal = vaultState$.find((g) => g.id.get() === goalId);
    if (goal) {
      const currentTxns = goal.transactions.get() || [];
      const newTransaction: SavingTransaction = {
        id: `t_${Date.now()}`,
        amount,
        source: source.trim(),
        comment: comment.trim(),
        date: Date.now(),
      };

      goal.transactions.set([...currentTxns, newTransaction]);

      const currentSaved = goal.saved.get();
      const target = goal.target.get();
      const newSaved = currentSaved + amount;

      goal.saved.set(newSaved);

      if (newSaved >= target && currentSaved < target) {
        vaultCelebration$.set({ goalId, title: goal.title.get() });
      }
    }
  },
  addVaultGoal(title: string, target: number) {
    if (!title.trim() || target <= 0) return;
    const newGoal: VaultGoal = {
      id: `v_${Date.now()}`,
      title: title.trim().toUpperCase(),
      target,
      saved: 0,
      transactions: [],
    };
    vaultState$.push(newGoal);
  },
  updateVaultGoal(id: string, updates: Partial<Omit<VaultGoal, 'id' | 'transactions' | 'saved'>>) {
    const goal = vaultState$.find((g) => g.id.get() === id);
    if (goal) {
      if (updates.title?.trim()) goal.title.set(updates.title.trim());
      if (updates.target !== undefined && updates.target > 0) goal.target.set(updates.target);
    }
  },
  deleteVaultGoal(id: string) {
    const goals = vaultState$.get();
    const index = goals.findIndex((g) => g.id === id);
    if (index !== -1) {
      vaultState$[index].delete();
    }
  },
  addProject(title: string, category: string, neglected: boolean = false) {
    if (!title.trim()) return;
    const newProject: Project = {
      id: `p_${Date.now()}`,
      title: title.trim().toUpperCase(),
      category: category.trim().toUpperCase() || 'GENERAL',
      neglected,
      milestones: [],
    };
    blueprintState$.push(newProject);
  },
  updateProject(id: string, updates: Partial<Omit<Project, 'id' | 'neglected'>>) {
    const project = blueprintState$.find((p) => p.id.get() === id);
    if (project) {
      if (updates.title?.trim()) project.title.set(updates.title.trim());
      if (updates.category !== undefined) {
        project.category.set(updates.category.trim() || 'GENERAL');
      }
    }
  },
  deleteProject(id: string) {
    const projects = blueprintState$.get();
    const index = projects.findIndex((p) => p.id === id);
    if (index !== -1) {
      blueprintState$[index].delete();
    }
  },
  addMilestone(projectId: string, title: string) {
    if (!title.trim()) return;
    const project = blueprintState$.find((p) => p.id.get() === projectId);
    if (project) {
      const currentMilestones = project.milestones.get() || [];
      project.milestones.set([
        ...currentMilestones,
        {
          id: `m_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          title: title.trim(),
          completed: false,
        },
      ]);
    }
  },
  toggleMilestone(projectId: string, milestoneId: string) {
    const project = blueprintState$.find((p) => p.id.get() === projectId);
    if (project) {
      const milestones = project.milestones.get() || [];
      const milestoneIndex = milestones.findIndex((m) => m.id === milestoneId);
      if (milestoneIndex !== -1) {
        const newMilestones = [...milestones];
        newMilestones[milestoneIndex] = {
          ...newMilestones[milestoneIndex],
          completed: !newMilestones[milestoneIndex].completed,
        };
        project.milestones.set(newMilestones);
      }
    }
  },
  editMilestone(projectId: string, milestoneId: string, newTitle: string) {
    if (!newTitle.trim()) return;
    const project = blueprintState$.find((p) => p.id.get() === projectId);
    if (project) {
      const milestones = project.milestones.get() || [];
      const milestoneIndex = milestones.findIndex((m) => m.id === milestoneId);
      if (milestoneIndex !== -1) {
        const newMilestones = [...milestones];
        newMilestones[milestoneIndex] = {
          ...newMilestones[milestoneIndex],
          title: newTitle.trim(),
        };
        project.milestones.set(newMilestones);
      }
    }
  },
  deleteMilestone(projectId: string, milestoneId: string) {
    const project = blueprintState$.find((p) => p.id.get() === projectId);
    if (project) {
      const milestones = project.milestones.get() || [];
      const newMilestones = milestones.filter((m) => m.id !== milestoneId);
      project.milestones.set(newMilestones);
    }
  },
  toggleProjectNeglect(id: string) {
    const project = blueprintState$.find((p) => p.id.get() === id);
    if (project) {
      project.neglected.set(!project.neglected.get());
    }
  },
  updateProfile(username: string, role: string, avatarEmoji?: string) {
    if (username.trim()) userState$.username.set(username.trim());
    if (role.trim()) userState$.role.set(role.trim());
    if (avatarEmoji) userState$.avatarEmoji.set(avatarEmoji);
  },
  updateCurrency(code: string) {
    userState$.currencyCode.set(code);
  },
  async updateNotificationSettings(
    updates: Partial<{
      morningReminder: { enabled: boolean; hour: number; minute: number };
      eveningRecap: { enabled: boolean; hour: number; minute: number };
      streakAlert: { enabled: boolean };
    }>
  ) {
    if (updates.morningReminder) {
      notificationState$.morningReminder.set(updates.morningReminder);
    }
    if (updates.eveningRecap) {
      notificationState$.eveningRecap.set(updates.eveningRecap);
    }
    if (updates.streakAlert) {
      notificationState$.streakAlert.set(updates.streakAlert);
    }
    await this.rescheduleNotifications();
  },
  rescheduleNotifications(): Promise<void> {
    const run = async () => {
      await cancelAllScheduled();
      if (authState$.status.peek() === 'login') return; // Logged out
      const { morningReminder, eveningRecap, streakAlert } = notificationState$.get();

      if (morningReminder.enabled) {
        await scheduleMorningReminder(morningReminder.hour, morningReminder.minute);
      }
      if (eveningRecap.enabled) {
        await scheduleEveningRecap(eveningRecap.hour, eveningRecap.minute);
      }
      if (streakAlert.enabled) {
        const days = getStreakAlertDays();
        scheduledAlertDays = days.join();
        await scheduleStreakAlert(days);
      }
    };

    notificationQueue = notificationQueue
      .then(run)
      .catch((error) => console.warn('Failed to schedule notifications', error));
    return notificationQueue;
  },
  getWeekSummary(weekAnchorDate: Date) {
    const cells = getWeekDates(weekAnchorDate);
    let totalScheduled = 0;
    let totalCompleted = 0;
    
    let bestDay = { rate: -1, name: '', dateStr: '' };
    let worstDay = { rate: 2, name: '', dateStr: '' };

    const habitMap: Record<string, { title: string, scheduled: number, completed: number }> = {};
    const templates = habitTemplates$.get() || [];
    templates.forEach(t => {
      if (!t || !t.id || !t.title) return;
      if (!t.archivedAt) {
        habitMap[t.id] = { title: t.title, scheduled: 0, completed: 0 };
      }
    });

    const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

    for (const cell of cells) {
      const stats = this.getDayStats(cell.dateString);
      totalScheduled += stats.total;
      totalCompleted += stats.completed;

      if (stats.total > 0) {
        if (stats.rate > bestDay.rate) {
          bestDay = { rate: stats.rate, name: dayNames[cell.date.getDay()], dateStr: cell.dateString };
        }
        if (stats.rate < worstDay.rate) {
          worstDay = { rate: stats.rate, name: dayNames[cell.date.getDay()], dateStr: cell.dateString };
        }
      }

      stats.entries.forEach(e => {
        if (habitMap[e.habitId]) {
          habitMap[e.habitId].scheduled++;
          if (e.completed) {
            habitMap[e.habitId].completed++;
          }
        }
      });
    }

    const perHabitRates = Object.values(habitMap)
      .filter(h => h.scheduled > 0)
      .map(h => ({
        title: h.title,
        scheduledCount: h.scheduled,
        completedCount: h.completed,
        rate: h.scheduled > 0 ? h.completed / h.scheduled : 0,
      }))
      .sort((a, b) => b.rate - a.rate); // highest rate first

    const totalRate = totalScheduled > 0 ? totalCompleted / totalScheduled : 0;

    return {
      totalRate,
      bestDay: bestDay.rate >= 0 ? `${bestDay.name} (${Math.round(bestDay.rate * 100)}%)` : 'NONE',
      worstDay: worstDay.rate <= 1 ? `${worstDay.name} (${Math.round(worstDay.rate * 100)}%)` : 'NONE',
      perHabitRates,
    };
  },
  generateInsights(): Insight[] {
    const insights: Insight[] = [];

    const last30Days: string[] = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last30Days.push(getLocalDateString(d));
    }
    
    // gather data
    const dayStats = [0, 0, 0, 0, 0, 0, 0]; // 0-6 (Sun-Sat)
    const dayCounts = [0, 0, 0, 0, 0, 0, 0];
    const completionHours: number[] = [];
    const habitTitles: Record<string, string> = {};
    const habitStatsThisWeek: Record<string, { comp: number, sched: number }> = {};
    const habitStatsLastWeek: Record<string, { comp: number, sched: number }> = {};

    last30Days.forEach((dateStr, index) => {
      const log = readLog(dateStr);
      if (!log) return;
      
      // parse local date string correctly to get day of week
      const [year, month, day] = dateStr.split('-').map(Number);
      const d = new Date(year, month - 1, day);
      const dayOfWeek = d.getDay();
      
      let dayComp = 0;
      let daySched = log.entries.length;
      
      log.entries.forEach(e => {
        habitTitles[e.habitId] = e.title;
        
        // This week (0-6)
        if (index < 7) {
          if (!habitStatsThisWeek[e.habitId]) habitStatsThisWeek[e.habitId] = { comp: 0, sched: 0 };
          habitStatsThisWeek[e.habitId].sched++;
          if (e.completed) habitStatsThisWeek[e.habitId].comp++;
        } 
        // Last week (7-13)
        else if (index >= 7 && index < 14) {
          if (!habitStatsLastWeek[e.habitId]) habitStatsLastWeek[e.habitId] = { comp: 0, sched: 0 };
          habitStatsLastWeek[e.habitId].sched++;
          if (e.completed) habitStatsLastWeek[e.habitId].comp++;
        }
        
        if (e.completed) {
          dayComp++;
          if (e.completedAt) {
            const compDate = new Date(e.completedAt);
            completionHours.push(compDate.getHours());
          }
        }
      });
      
      if (daySched > 0) {
        dayStats[dayOfWeek] += (dayComp / daySched);
        dayCounts[dayOfWeek]++;
      }
    });
    
    // 1. Best Day
    let bestDayIdx = -1;
    let bestDayAvg = -1;
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    for(let i=0; i<7; i++) {
      if (dayCounts[i] > 0) {
        const avg = dayStats[i] / dayCounts[i];
        if (avg > bestDayAvg) {
          bestDayAvg = avg;
          bestDayIdx = i;
        }
      }
    }
    if (bestDayIdx !== -1 && bestDayAvg > 0) {
      insights.push({
        emoji: '📅',
        title: 'BEST DAY',
        description: `${dayNames[bestDayIdx]} is your strongest day (${Math.round(bestDayAvg * 100)}% avg)`,
        type: 'positive'
      });
    }
    
    // 2. Declining
    const activeHabitIds = new Set(
      (habitTemplates$.get() || []).filter((t) => t && !t.archivedAt).map((t) => t.id),
    );
    for (const [habitId, thisWeek] of Object.entries(habitStatsThisWeek)) {
      if (!activeHabitIds.has(habitId)) continue;
      const lastWeek = habitStatsLastWeek[habitId];
      if (lastWeek && thisWeek.sched > 0 && lastWeek.sched > 0) {
        const thisRate = thisWeek.comp / thisWeek.sched;
        const lastRate = lastWeek.comp / lastWeek.sched;
        if (lastRate - thisRate >= 0.2) {
          const dropPct = Math.round((lastRate - thisRate) * 100);
          insights.push({
            emoji: '📉',
            title: 'DECLINING',
            description: `${habitTitles[habitId]} has dropped ${dropPct}% this week vs last`,
            type: 'warning'
          });
          break; // Only show one declining warning
        }
      }
    }
    
    // 3. Early Bird / Night Owl
    if (completionHours.length > 5) {
      const morning = completionHours.filter(h => h >= 5 && h < 12).length;
      const evening = completionHours.filter(h => h >= 18 || h < 5).length;
      
      if (morning / completionHours.length > 0.5) {
        insights.push({
          emoji: '⏰',
          title: 'EARLY BIRD',
          description: 'You complete most habits before 12 PM',
          type: 'positive'
        });
      } else if (evening / completionHours.length > 0.5) {
        insights.push({
          emoji: '🌙',
          title: 'NIGHT OWL',
          description: 'You complete most habits in the evening',
          type: 'neutral'
        });
      }
    }
    
    // 4. Streaks
    const currentStreaks: Record<string, number> = {};
    const templates = habitTemplates$.get() || [];
    templates.forEach(t => {
      if (!t || !t.id) return;
      if (t.archivedAt) return;
      let streak = 0;
      
      const todayStr = last30Days[0];
      const todayLog = readLog(todayStr);
      if (todayLog) {
         const entry = todayLog.entries.find(e => e.habitId === t.id);
         if (entry && entry.completed) streak++;
      }
      
      for (let i = 1; i < 30; i++) {
        const dStr = last30Days[i];
        const log = readLog(dStr);
        if (!log) {
          if (isHabitActiveOnDate(t, parseLocalDateString(dStr))) break; // Missed
          continue;
        }
        const entry = log.entries.find(e => e.habitId === t.id);
        if (!entry) continue; // Not scheduled that day
        
        if (entry.completed) {
          streak++;
        } else {
          break; 
        }
      }
      currentStreaks[t.id] = streak;
    });

    const highestStreakHabit = Object.entries(currentStreaks).sort((a,b) => b[1] - a[1])[0];
    if (highestStreakHabit && highestStreakHabit[1] >= 3) {
      insights.push({
        emoji: '🔥',
        title: 'ON FIRE',
        description: `${habitTitles[highestStreakHabit[0]]} is on a ${highestStreakHabit[1]}-day streak!`,
        type: 'positive'
      });
    }

    return insights;
  },
};
