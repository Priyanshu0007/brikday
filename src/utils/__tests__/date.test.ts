import { isHabitActiveOnDate, shiftMonth } from '../date';
import { HabitTemplate } from '@/state/types';

describe('alternate-day habits', () => {
  test('keep alternating through a whole year, including daylight-saving changes', () => {
    const habit = {
      id: 'h',
      title: 'H',
      scheduleType: 'alternate_days',
      specificDays: [],
      startDate: new Date(2026, 0, 1).getTime(),
      createdAt: 0,
    } as HabitTemplate;
    for (let i = 0; i < 365; i++) {
      expect(isHabitActiveOnDate(habit, new Date(2026, 0, 1 + i, 12))).toBe(i % 2 === 0);
    }
  });
});

describe('shiftMonth()', () => {
  test('moves exactly one month even from the 31st', () => {
    const next = shiftMonth(new Date(2026, 0, 31), 1);
    expect([next.getFullYear(), next.getMonth()]).toEqual([2026, 1]);
    const prev = shiftMonth(new Date(2026, 2, 31), -1);
    expect([prev.getFullYear(), prev.getMonth()]).toEqual([2026, 1]);
  });
});
