import { describe, expect, it } from 'vitest';
import {
  formatDueDate,
  isValidCalendarDate,
  parseQuickTaskInput,
  validateImportPayload,
} from './taskParser';
import { STORE_VERSION } from '@/types/task';

describe('parseQuickTaskInput', () => {
  const fixedNow = new Date(2026, 11, 17, 12, 0, 0); // Dec 17, 2026

  it('parses priority, tags, and @today into clean metadata', () => {
    const result = parseQuickTaskInput('Finish Lab 14 !high #uni #cs344 @today', fixedNow);
    expect(result).toEqual({
      title: 'Finish Lab 14',
      priority: 'high',
      tags: ['uni', 'cs344'],
      dueDate: '2026-12-17',
    });
  });

  it('supports aliases !boss, !med, !side, @tomorrow, and @next-week', () => {
    expect(parseQuickTaskInput('Defeat CSS bug !boss @tomorrow', fixedNow)).toEqual({
      title: 'Defeat CSS bug',
      priority: 'high',
      tags: [],
      dueDate: '2026-12-18',
    });
    expect(parseQuickTaskInput('Water plant !side @next-week #home', fixedNow)).toEqual({
      title: 'Water plant',
      priority: 'low',
      tags: ['home'],
      dueDate: '2026-12-24',
    });
  });

  it('parses explicit valid ISO dates and keeps invalid dates inside title', () => {
    expect(parseQuickTaskInput('Submit report @2026-12-25', fixedNow).dueDate).toBe('2026-12-25');
    const invalid = parseQuickTaskInput('Check date @2026-02-31', fixedNow);
    expect(invalid.dueDate).toBeUndefined();
    expect(invalid.title).toContain('@2026-02-31');
  });

  it('deduplicates and caps tags at 4', () => {
    const res = parseQuickTaskInput('Tag test #a #A #b #c #d #e', fixedNow);
    expect(res.tags).toEqual(['a', 'b', 'c', 'd']);
  });

  it('defaults priority to medium when omitted', () => {
    expect(parseQuickTaskInput('Buy milk', fixedNow)).toEqual({
      title: 'Buy milk',
      priority: 'medium',
      tags: [],
      dueDate: undefined,
    });
  });
});

describe('isValidCalendarDate & formatDueDate', () => {
  const fixedNow = new Date(2026, 11, 17, 12, 0, 0);

  it('validates real calendar dates accurately', () => {
    expect(isValidCalendarDate('2026-12-17')).toBe(true);
    expect(isValidCalendarDate('2026-02-30')).toBe(false);
    expect(isValidCalendarDate('not-a-date')).toBe(false);
  });

  it('formats Today, Tomorrow, and Overdue dates', () => {
    expect(formatDueDate('2026-12-17', fixedNow)).toEqual({
      label: 'Today',
      isOverdue: false,
      isToday: true,
    });
    expect(formatDueDate('2026-12-18', fixedNow)).toEqual({
      label: 'Tomorrow',
      isOverdue: false,
      isToday: false,
    });
    expect(formatDueDate('2026-12-10', fixedNow)?.isOverdue).toBe(true);
  });
});

describe('validateImportPayload', () => {
  const validPayload = {
    schemaVersion: STORE_VERSION,
    exportedAt: '2026-12-17T10:00:00.000Z',
    app: 'zenquest',
    data: {
      tasks: [
        {
          id: 't-1',
          title: 'Valid task',
          completed: false,
          priority: 'high',
          tags: ['uni'],
          dueDate: '2026-12-17',
          subtasks: [{ id: 's-1', title: 'Sub', completed: false }],
          createdAt: '2026-12-17T09:00:00.000Z',
          order: 0,
        },
      ],
      xp: 120,
      streak: 2,
      lastActiveDate: '2026-12-17',
      totalCompleted: 4,
      focusCompleted: 1,
      zenCompletions: 2,
      dailyGoal: 5,
      weeklyCompletions: { '2026-12-17': 2 },
      unlockedBadges: ['first-step', 'focus-knight'],
      modePreference: 'auto',
      resolvedMode: 'zen',
      autoEnabled: true,
    },
  };

  it('accepts a well-formed ZenQuest export payload', () => {
    const res = validateImportPayload(validPayload);
    expect(res.ok).toBe(true);
  });

  it('rejects non-objects and wrong app signature', () => {
    expect(validateImportPayload(null).ok).toBe(false);
    expect(validateImportPayload([]).ok).toBe(false);
    expect(validateImportPayload({ ...validPayload, app: 'other' }).ok).toBe(false);
  });

  it('rejects wrong schemaVersion', () => {
    expect(validateImportPayload({ ...validPayload, schemaVersion: 999 }).ok).toBe(false);
  });

  it('rejects duplicate task IDs and invalid priority values', () => {
    const dup = {
      ...validPayload,
      data: {
        ...validPayload.data,
        tasks: [validPayload.data.tasks[0], validPayload.data.tasks[0]],
      },
    };
    expect(validateImportPayload(dup).ok).toBe(false);

    const badPriority = {
      ...validPayload,
      data: {
        ...validPayload.data,
        tasks: [{ ...validPayload.data.tasks[0], priority: 'extreme' }],
      },
    };
    expect(validateImportPayload(badPriority).ok).toBe(false);
  });

  it('rejects negative XP and unknown badge IDs', () => {
    const negXp = { ...validPayload, data: { ...validPayload.data, xp: -10 } };
    expect(validateImportPayload(negXp).ok).toBe(false);

    const badBadge = {
      ...validPayload,
      data: { ...validPayload.data, unlockedBadges: ['nonexistent-badge'] },
    };
    expect(validateImportPayload(badBadge).ok).toBe(false);
  });
});
