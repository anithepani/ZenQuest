import { beforeEach, describe, expect, it } from 'vitest';
import { useTaskStore } from './useTaskStore';
import { AUTO_BLOOM_THRESHOLD, FOCUS_BONUS_XP, getLevelFromXp, PRIORITY_XP } from '@/types/task';

describe('useTaskStore gamification & mode state machine', () => {
  beforeEach(() => {
    localStorage.clear();
    useTaskStore.getState().resetDemoData();
  });

  it('awards XP, increases combo multiplier on rapid completions, and unlocks badges', () => {
    const store = useTaskStore.getState();
    const t1 = store.addTask('Task One !high')!;
    const t2 = store.addTask('Task Two !medium')!;
    const t3 = store.addTask('Task Three !medium')!;

    const baseTime = new Date(2026, 11, 17, 14, 0, 0).getTime();
    const startXp = useTaskStore.getState().xp;

    // 1st completion: 1x high (45 XP)
    useTaskStore.getState().toggleTask(t1.id, baseTime);
    expect(useTaskStore.getState().xp).toBe(startXp + PRIORITY_XP.high);
    expect(useTaskStore.getState().unlockedBadges).toContain('boss-slayer');
    expect(useTaskStore.getState().unlockedBadges).toContain('first-step');

    // 2nd rapid completion: 1.5x medium (Math.round(25 * 1.5) = 38 XP)
    useTaskStore.getState().toggleTask(t2.id, baseTime + 5_000);
    expect(useTaskStore.getState().comboCount).toBe(2);
    expect(useTaskStore.getState().xp).toBe(startXp + 45 + Math.round(25 * 1.5));

    // 3rd rapid completion: 2x medium (50 XP) -> unlocks combo-master & zen-minimalist
    useTaskStore.getState().toggleTask(t3.id, baseTime + 10_000);
    expect(useTaskStore.getState().comboCount).toBe(3);
    expect(useTaskStore.getState().unlockedBadges).toContain('combo-master');
    expect(useTaskStore.getState().unlockedBadges).toContain('zen-minimalist');
    expect(getLevelFromXp(useTaskStore.getState().xp)).toBeGreaterThanOrEqual(2);
  });

  it('blooms Auto mode into Arcade after 3 session completions and obeys deterministic pin exit', () => {
    useTaskStore.getState().setModePreference('auto');
    expect(useTaskStore.getState().resolvedMode).toBe('zen');
    expect(useTaskStore.getState().autoEnabled).toBe(true);

    const t1 = useTaskStore.getState().addTask('Step 1')!;
    const t2 = useTaskStore.getState().addTask('Step 2')!;
    const t3 = useTaskStore.getState().addTask('Step 3')!;
    const now = Date.now();

    useTaskStore.getState().toggleTask(t1.id, now);
    expect(useTaskStore.getState().resolvedMode).toBe('zen');
    useTaskStore.getState().toggleTask(t2.id, now + 1000);
    expect(useTaskStore.getState().resolvedMode).toBe('zen');
    expect(useTaskStore.getState().autoSessionCompletions).toBe(AUTO_BLOOM_THRESHOLD - 1);

    useTaskStore.getState().toggleTask(t3.id, now + 2000);
    expect(useTaskStore.getState().resolvedMode).toBe('arcade');
    expect(useTaskStore.getState().pendingAutoBloom).toBe(true);

    // Deterministic exit/pin rule: explicitly pinning Zen clears autoEnabled persistently
    useTaskStore.getState().pinMode('zen');
    expect(useTaskStore.getState().modePreference).toBe('zen');
    expect(useTaskStore.getState().resolvedMode).toBe('zen');
    expect(useTaskStore.getState().autoEnabled).toBe(false);
    expect(useTaskStore.getState().pendingAutoBloom).toBe(false);

    // Completing 3 more tasks must NOT auto-bloom again
    const extra = [
      useTaskStore.getState().addTask('Extra 1')!,
      useTaskStore.getState().addTask('Extra 2')!,
      useTaskStore.getState().addTask('Extra 3')!,
    ];
    extra.forEach((t, i) => useTaskStore.getState().toggleTask(t.id, now + 5000 + i * 500));
    expect(useTaskStore.getState().resolvedMode).toBe('zen');
  });

  it('supports undo delete restoring task at original index', () => {
    const initialTasks = useTaskStore.getState().tasks;
    const victim = initialTasks[1];
    useTaskStore.getState().deleteTask(victim.id);
    expect(useTaskStore.getState().tasks.some((t) => t.id === victim.id)).toBe(false);

    useTaskStore.getState().undoDelete();
    const restored = useTaskStore.getState().tasks;
    expect(restored[1].id).toBe(victim.id);
  });

  it('grants bonus XP and Focus Knight badge on completing a Focus Boss sprint', () => {
    const startXp = useTaskStore.getState().xp;
    const firstId = useTaskStore.getState().tasks[0].id;
    useTaskStore.getState().completeFocusSession(firstId);
    expect(useTaskStore.getState().xp).toBe(startXp + FOCUS_BONUS_XP);
    expect(useTaskStore.getState().unlockedBadges).toContain('focus-knight');
  });

  it('exports and re-imports state round-trip cleanly and rejects corrupt imports', () => {
    useTaskStore.getState().addTask('Roundtrip item !high #test');
    const exported = useTaskStore.getState().exportData();
    useTaskStore.getState().resetDemoData();

    const imported = useTaskStore.getState().importData(exported);
    expect(imported.ok).toBe(true);
    expect(useTaskStore.getState().tasks.some((t) => t.title === 'Roundtrip item')).toBe(true);

    const bad = useTaskStore.getState().importData({ broken: true });
    expect(bad.ok).toBe(false);
  });

  it('increments streak across consecutive days', () => {
    const day1 = new Date(2026, 11, 15, 10, 0, 0).getTime();
    const day2 = new Date(2026, 11, 16, 10, 0, 0).getTime();
    const t1 = useTaskStore.getState().addTask('Day 1 task')!;
    const t2 = useTaskStore.getState().addTask('Day 2 task')!;

    useTaskStore.getState().toggleTask(t1.id, day1);
    expect(useTaskStore.getState().streak).toBe(1);

    useTaskStore.getState().toggleTask(t2.id, day2);
    expect(useTaskStore.getState().streak).toBe(2);
    expect(useTaskStore.getState().unlockedBadges).toContain('streak-starter');
  });
});
