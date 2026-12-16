import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  addDaysIso,
  AUTO_BLOOM_THRESHOLD,
  COMBO_WINDOW_MS,
  FOCUS_BONUS_XP,
  getComboMultiplier,
  getLevelFromXp,
  getTodayIso,
  PRIORITY_XP,
  STORE_VERSION,
  type BadgeId,
  type ExportPayload,
  type GamificationEvent,
  type ModePreference,
  type Priority,
  type ResolvedMode,
  type Task,
  type TaskFilter,
} from '@/types/task';
import { createSeedTasks, createSeedWeeklyCompletions } from '@/utils/seedData';
import { parseQuickTaskInput, validateImportPayload } from '@/utils/taskParser';

const STORAGE_KEY = 'zenquest-store-v1';
const MODE_FLAG_KEY = 'zenquest-mode-flag';

let eventCounter = 1;
function nextEventId(): number {
  eventCounter += 1;
  return eventCounter;
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function syncDomMode(mode: ResolvedMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-mode', mode);
  if (mode === 'arcade') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const meta = document.getElementById('theme-color-meta');
  if (meta) {
    meta.setAttribute('content', mode === 'arcade' ? '#09090f' : '#fafaf9');
  }
  try {
    localStorage.setItem(MODE_FLAG_KEY, mode);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

interface DeletedSnapshot {
  task: Task;
  index: number;
}

export interface TaskStoreState {
  // Persisted core & mode state
  tasks: Task[];
  filter: TaskFilter;
  searchQuery: string;
  modePreference: ModePreference;
  resolvedMode: ResolvedMode;
  autoEnabled: boolean;
  autoSessionCompletions: number;

  // Persisted gamification state
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  totalCompleted: number;
  focusCompleted: number;
  zenCompletions: number;
  comboCount: number;
  comboExpiresAt: number;
  dailyGoal: number;
  dailyCompleted: number;
  dailyDate: string;
  weeklyCompletions: Record<string, number>;
  unlockedBadges: BadgeId[];
  soundEnabled: boolean;

  // Transient UI state (not persisted)
  activeFocusTaskId: string | null;
  selectedTaskId: string | null;
  commandOpen: boolean;
  badgesOpen: boolean;
  lastDeleted: DeletedSnapshot | null;
  announcement: string;
  pendingAutoBloom: boolean;
  recentEvent: GamificationEvent | null;

  // Actions
  addTask: (rawInput: string, overrides?: Partial<Pick<Task, 'priority' | 'tags' | 'dueDate' | 'notes'>>) => Task | null;
  updateTask: (id: string, patch: Partial<Pick<Task, 'title' | 'notes' | 'priority' | 'tags' | 'dueDate'>>) => void;
  deleteTask: (id: string) => void;
  undoDelete: () => void;
  toggleTask: (id: string, nowMs?: number) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  reorderTasks: (activeId: string, overId: string) => void;
  clearCompleted: () => number;
  setFilter: (filter: TaskFilter) => void;
  setSearchQuery: (q: string) => void;
  setModePreference: (pref: ModePreference) => void;
  pinMode: (mode: ResolvedMode) => void;
  acknowledgeAutoBloom: () => void;
  toggleSound: () => void;
  setDailyGoal: (goal: number) => void;
  setActiveFocusTask: (taskId: string | null) => void;
  completeFocusSession: (taskId: string) => void;
  setSelectedTaskId: (id: string | null) => void;
  setCommandOpen: (open: boolean) => void;
  setBadgesOpen: (open: boolean) => void;
  decayComboIfExpired: (nowMs?: number) => void;
  announce: (msg: string) => void;
  clearEvent: () => void;
  resetDemoData: () => void;
  exportData: () => ExportPayload;
  importData: (raw: unknown) => { ok: true; count: number } | { ok: false; error: string };
}

function buildInitialData(now: Date = new Date()) {
  const today = getTodayIso(now);
  return {
    tasks: createSeedTasks(now),
    filter: 'all' as TaskFilter,
    searchQuery: '',
    modePreference: 'zen' as ModePreference,
    resolvedMode: 'zen' as ResolvedMode,
    autoEnabled: false,
    autoSessionCompletions: 0,
    xp: 25,
    streak: 1,
    lastActiveDate: today,
    totalCompleted: 1,
    focusCompleted: 0,
    zenCompletions: 0,
    comboCount: 0,
    comboExpiresAt: 0,
    dailyGoal: 5,
    dailyCompleted: 1,
    dailyDate: today,
    weeklyCompletions: createSeedWeeklyCompletions(now),
    unlockedBadges: [] as BadgeId[],
    soundEnabled: false,
  };
}

function evaluateBadges(ctx: {
  unlocked: BadgeId[];
  tasks: Task[];
  totalCompleted: number;
  focusCompleted: number;
  zenCompletions: number;
  streak: number;
  comboMultiplier: number;
  completedPriority?: Priority;
}): { nextBadges: BadgeId[]; newlyUnlocked: BadgeId[] } {
  const set = new Set<BadgeId>(ctx.unlocked);
  const newlyUnlocked: BadgeId[] = [];

  const grant = (id: BadgeId, condition: boolean) => {
    if (condition && !set.has(id)) {
      set.add(id);
      newlyUnlocked.push(id);
    }
  };

  grant('first-step', ctx.totalCompleted >= 1);
  grant('combo-master', ctx.comboMultiplier >= 2);
  grant('focus-knight', ctx.focusCompleted >= 1);
  grant('zen-minimalist', ctx.zenCompletions >= 3);
  grant('zero-inbox', ctx.tasks.length > 0 && ctx.tasks.every((t) => t.completed));
  grant('streak-starter', ctx.streak >= 2);
  grant('quest-collector', ctx.totalCompleted >= 10);
  grant('boss-slayer', ctx.completedPriority === 'high');

  return { nextBadges: Array.from(set), newlyUnlocked };
}

export const useTaskStore = create<TaskStoreState>()(
  persist(
    (set, get) => ({
      ...buildInitialData(),
      activeFocusTaskId: null,
      selectedTaskId: null,
      commandOpen: false,
      badgesOpen: false,
      lastDeleted: null,
      announcement: '',
      pendingAutoBloom: false,
      recentEvent: null,

      addTask: (rawInput, overrides) => {
        const parsed = parseQuickTaskInput(rawInput);
        const title = parsed.title.trim();
        if (!title) return null;

        const state = get();
        const maxOrder = state.tasks.reduce((max, t) => Math.max(max, t.order), -1);
        const newTask: Task = {
          id: makeId('task'),
          title,
          notes: overrides?.notes,
          completed: false,
          priority: overrides?.priority ?? parsed.priority,
          tags: overrides?.tags ?? parsed.tags,
          dueDate: overrides?.dueDate ?? parsed.dueDate,
          subtasks: [],
          createdAt: new Date().toISOString(),
          order: maxOrder + 1,
        };

        set({
          tasks: [newTask, ...state.tasks].map((t, idx) => ({ ...t, order: idx })),
          announcement: `Added task "${newTask.title}"`,
        });
        return newTask;
      },

      updateTask: (id, patch) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...patch,
                  title: patch.title !== undefined ? patch.title.trim() || t.title : t.title,
                  tags: patch.tags !== undefined ? Array.from(new Set(patch.tags.map((tag) => tag.toLowerCase().trim()).filter(Boolean))).slice(0, 4) : t.tags,
                }
              : t,
          ),
          announcement: 'Task updated',
        }));
      },

      deleteTask: (id) => {
        const state = get();
        const index = state.tasks.findIndex((t) => t.id === id);
        if (index === -1) return;
        const task = state.tasks[index];
        const remaining = state.tasks.filter((t) => t.id !== id).map((t, idx) => ({ ...t, order: idx }));
        set({
          tasks: remaining,
          lastDeleted: { task, index },
          activeFocusTaskId: state.activeFocusTaskId === id ? null : state.activeFocusTaskId,
          selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
          announcement: `Deleted task "${task.title}"`,
        });
      },

      undoDelete: () => {
        const state = get();
        if (!state.lastDeleted) return;
        const { task, index } = state.lastDeleted;
        const next = [...state.tasks];
        const safeIdx = Math.min(Math.max(0, index), next.length);
        next.splice(safeIdx, 0, task);
        set({
          tasks: next.map((t, idx) => ({ ...t, order: idx })),
          lastDeleted: null,
          announcement: `Restored task "${task.title}"`,
        });
      },

      toggleTask: (id, nowMs = Date.now()) => {
        const state = get();
        const target = state.tasks.find((t) => t.id === id);
        if (!target) return;

        const nowDate = new Date(nowMs);
        const today = getTodayIso(nowDate);
        const yesterday = addDaysIso(nowDate, -1);
        const markingComplete = !target.completed;

        const updatedTasks = state.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                completed: markingComplete,
                completedAt: markingComplete ? nowDate.toISOString() : undefined,
              }
            : t,
        );

        if (!markingComplete) {
          const rollbackXp = Math.max(0, state.xp - PRIORITY_XP[target.priority]);
          const currentDayCount = state.weeklyCompletions[today] ?? 0;
          set({
            tasks: updatedTasks,
            xp: rollbackXp,
            totalCompleted: Math.max(0, state.totalCompleted - 1),
            dailyCompleted:
              state.dailyDate === today ? Math.max(0, state.dailyCompleted - 1) : state.dailyCompleted,
            weeklyCompletions: {
              ...state.weeklyCompletions,
              [today]: Math.max(0, currentDayCount - 1),
            },
            announcement: `Marked "${target.title}" active`,
          });
          return;
        }

        // Marking complete: update combo, XP, streak, daily, weekly, badges, and Auto mode bloom
        const comboActive = state.comboExpiresAt > nowMs;
        const nextComboCount = comboActive ? state.comboCount + 1 : 1;
        const nextComboExpiresAt = nowMs + COMBO_WINDOW_MS;
        const multiplier = getComboMultiplier(nextComboCount);
        const baseXp = PRIORITY_XP[target.priority];
        const earnedXp = Math.round(baseXp * multiplier);
        const oldLevel = getLevelFromXp(state.xp);
        const nextXp = state.xp + earnedXp;
        const newLevel = getLevelFromXp(nextXp);

        let nextStreak: number;
        if (state.lastActiveDate === today) {
          nextStreak = Math.max(1, state.streak);
        } else if (state.lastActiveDate === yesterday) {
          nextStreak = state.streak + 1;
        } else {
          nextStreak = 1;
        }

        const nextTotalCompleted = state.totalCompleted + 1;
        const nextZenCompletions =
          state.resolvedMode === 'zen' ? state.zenCompletions + 1 : state.zenCompletions;
        const nextDailyCompleted =
          state.dailyDate === today ? state.dailyCompleted + 1 : 1;
        const nextWeekly = {
          ...state.weeklyCompletions,
          [today]: (state.weeklyCompletions[today] ?? 0) + 1,
        };

        const { nextBadges, newlyUnlocked } = evaluateBadges({
          unlocked: state.unlockedBadges,
          tasks: updatedTasks,
          totalCompleted: nextTotalCompleted,
          focusCompleted: state.focusCompleted,
          zenCompletions: nextZenCompletions,
          streak: nextStreak,
          comboMultiplier: multiplier,
          completedPriority: target.priority,
        });

        let nextResolvedMode = state.resolvedMode;
        let nextAutoSession = state.autoSessionCompletions;
        let nextPendingBloom = false;

        if (state.autoEnabled && state.resolvedMode === 'zen') {
          nextAutoSession = state.autoSessionCompletions + 1;
          if (nextAutoSession >= AUTO_BLOOM_THRESHOLD) {
            nextResolvedMode = 'arcade';
            nextPendingBloom = true;
            syncDomMode('arcade');
          }
        }

        let event: GamificationEvent;
        if (nextPendingBloom) {
          event = {
            id: nextEventId(),
            type: 'auto-bloom',
            xpEarned: earnedXp,
            comboMultiplier: multiplier,
            level: newLevel,
            message: `Auto bloomed into Arcade (+${earnedXp} XP)`,
          };
        } else if (newLevel > oldLevel) {
          event = {
            id: nextEventId(),
            type: 'level-up',
            xpEarned: earnedXp,
            level: newLevel,
            comboMultiplier: multiplier,
            message: `Level Up! You reached Level ${newLevel} (+${earnedXp} XP)`,
          };
        } else if (newlyUnlocked.length > 0) {
          event = {
            id: nextEventId(),
            type: 'badge',
            xpEarned: earnedXp,
            badgeId: newlyUnlocked[0],
            comboMultiplier: multiplier,
            message: `Badge unlocked! +${earnedXp} XP`,
          };
        } else {
          event = {
            id: nextEventId(),
            type: 'task-complete',
            xpEarned: earnedXp,
            comboMultiplier: multiplier,
            message:
              multiplier > 1
                ? `+${earnedXp} XP (${multiplier}x combo)`
                : `+${earnedXp} XP earned`,
          };
        }

        set({
          tasks: updatedTasks,
          xp: nextXp,
          streak: nextStreak,
          lastActiveDate: today,
          totalCompleted: nextTotalCompleted,
          zenCompletions: nextZenCompletions,
          comboCount: nextComboCount,
          comboExpiresAt: nextComboExpiresAt,
          dailyCompleted: nextDailyCompleted,
          dailyDate: today,
          weeklyCompletions: nextWeekly,
          unlockedBadges: nextBadges,
          resolvedMode: nextResolvedMode,
          autoSessionCompletions: nextAutoSession,
          pendingAutoBloom: nextPendingBloom,
          recentEvent: event,
          activeFocusTaskId: state.activeFocusTaskId === id ? null : state.activeFocusTaskId,
          announcement: nextPendingBloom
            ? `Completed "${target.title}". Auto mode bloomed into Arcade mode.`
            : `Completed "${target.title}". ${event.message}`,
        });
      },

      addSubtask: (taskId, title) => {
        const clean = title.trim();
        if (!clean) return;
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: [...t.subtasks, { id: makeId('st'), title: clean, completed: false }],
                }
              : t,
          ),
        }));
      },

      toggleSubtask: (taskId, subtaskId) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, completed: !st.completed } : st,
                  ),
                }
              : t,
          ),
        }));
      },

      deleteSubtask: (taskId, subtaskId) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.filter((st) => st.id !== subtaskId),
                }
              : t,
          ),
        }));
      },

      reorderTasks: (activeId, overId) => {
        if (activeId === overId) return;
        set((state) => {
          const oldIndex = state.tasks.findIndex((t) => t.id === activeId);
          const newIndex = state.tasks.findIndex((t) => t.id === overId);
          if (oldIndex === -1 || newIndex === -1) return state;
          const next = [...state.tasks];
          const [moved] = next.splice(oldIndex, 1);
          next.splice(newIndex, 0, moved);
          return {
            tasks: next.map((t, idx) => ({ ...t, order: idx })),
            announcement: `Reordered "${moved.title}" to position ${newIndex + 1}`,
          };
        });
      },

      clearCompleted: () => {
        const state = get();
        const removedCount = state.tasks.filter((t) => t.completed).length;
        if (removedCount === 0) return 0;
        const remaining = state.tasks.filter((t) => !t.completed).map((t, idx) => ({ ...t, order: idx }));
        set({
          tasks: remaining,
          announcement: `Cleared ${removedCount} completed ${removedCount === 1 ? 'task' : 'tasks'}`,
        });
        return removedCount;
      },

      setFilter: (filter) => set({ filter }),

      setSearchQuery: (searchQuery) => set({ searchQuery }),

      setModePreference: (pref) => {
        if (pref === 'auto') {
          syncDomMode('zen');
          set({
            modePreference: 'auto',
            resolvedMode: 'zen',
            autoEnabled: true,
            autoSessionCompletions: 0,
            pendingAutoBloom: false,
            announcement: 'Switched to Auto adaptive mode starting in Zen',
          });
          return;
        }
        syncDomMode(pref);
        set({
          modePreference: pref,
          resolvedMode: pref,
          autoEnabled: false,
          autoSessionCompletions: 0,
          pendingAutoBloom: false,
          announcement: `Switched to ${pref === 'arcade' ? 'Arcade' : 'Zen'} mode`,
        });
      },

      pinMode: (mode) => {
        syncDomMode(mode);
        set({
          modePreference: mode,
          resolvedMode: mode,
          autoEnabled: false,
          autoSessionCompletions: 0,
          pendingAutoBloom: false,
          announcement: `Pinned ${mode === 'arcade' ? 'Arcade' : 'Zen'} mode`,
        });
      },

      acknowledgeAutoBloom: () => set({ pendingAutoBloom: false }),

      toggleSound: () =>
        set((state) => ({
          soundEnabled: !state.soundEnabled,
          announcement: !state.soundEnabled ? 'Sound effects enabled' : 'Sound effects muted',
        })),

      setDailyGoal: (goal) => {
        const clamped = Math.min(20, Math.max(1, Math.round(goal)));
        set({ dailyGoal: clamped });
      },

      setActiveFocusTask: (activeFocusTaskId) => set({ activeFocusTaskId }),

      completeFocusSession: (taskId) => {
        const state = get();
        const oldLevel = getLevelFromXp(state.xp);
        const nextXp = state.xp + FOCUS_BONUS_XP;
        const newLevel = getLevelFromXp(nextXp);
        const nextFocusCompleted = state.focusCompleted + 1;
        const task = state.tasks.find((t) => t.id === taskId);

        const { nextBadges } = evaluateBadges({
          unlocked: state.unlockedBadges,
          tasks: state.tasks,
          totalCompleted: state.totalCompleted,
          focusCompleted: nextFocusCompleted,
          zenCompletions: state.zenCompletions,
          streak: state.streak,
          comboMultiplier: getComboMultiplier(state.comboCount),
        });

        set({
          xp: nextXp,
          focusCompleted: nextFocusCompleted,
          unlockedBadges: nextBadges,
          activeFocusTaskId: null,
          recentEvent: {
            id: nextEventId(),
            type: 'boss-clear',
            xpEarned: FOCUS_BONUS_XP,
            level: newLevel > oldLevel ? newLevel : undefined,
            message: task
              ? `Boss sprint cleared for "${task.title}"! +${FOCUS_BONUS_XP} XP`
              : `Focus sprint complete! +${FOCUS_BONUS_XP} XP`,
          },
          announcement: `Focus Boss sprint completed. Earned ${FOCUS_BONUS_XP} bonus XP.`,
        });
      },

      setSelectedTaskId: (selectedTaskId) => set({ selectedTaskId }),
      setCommandOpen: (commandOpen) => set({ commandOpen }),
      setBadgesOpen: (badgesOpen) => set({ badgesOpen }),

      decayComboIfExpired: (nowMs = Date.now()) => {
        const state = get();
        if (state.comboCount > 0 && state.comboExpiresAt <= nowMs) {
          set({ comboCount: 0, comboExpiresAt: 0 });
        }
      },

      announce: (announcement) => set({ announcement }),

      clearEvent: () => set({ recentEvent: null }),

      resetDemoData: () => {
        const initial = buildInitialData();
        syncDomMode(initial.resolvedMode);
        set({
          ...initial,
          activeFocusTaskId: null,
          selectedTaskId: null,
          lastDeleted: null,
          pendingAutoBloom: false,
          recentEvent: null,
          announcement: 'Demo data restored',
        });
      },

      exportData: () => {
        const s = get();
        return {
          schemaVersion: STORE_VERSION,
          exportedAt: new Date().toISOString(),
          app: 'zenquest',
          data: {
            tasks: s.tasks,
            xp: s.xp,
            streak: s.streak,
            lastActiveDate: s.lastActiveDate,
            totalCompleted: s.totalCompleted,
            focusCompleted: s.focusCompleted,
            zenCompletions: s.zenCompletions,
            dailyGoal: s.dailyGoal,
            weeklyCompletions: s.weeklyCompletions,
            unlockedBadges: s.unlockedBadges,
            modePreference: s.modePreference,
            resolvedMode: s.resolvedMode,
            autoEnabled: s.autoEnabled,
          },
        };
      },

      importData: (raw) => {
        const result = validateImportPayload(raw);
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
        const { data } = result.payload;
        const today = getTodayIso();
        syncDomMode(data.resolvedMode);
        set({
          tasks: data.tasks.map((t, idx) => ({ ...t, order: idx })),
          xp: data.xp,
          streak: data.streak,
          lastActiveDate: data.lastActiveDate,
          totalCompleted: data.totalCompleted,
          focusCompleted: data.focusCompleted,
          zenCompletions: data.zenCompletions,
          dailyGoal: Math.min(20, Math.max(1, data.dailyGoal)),
          dailyCompleted: data.weeklyCompletions[today] ?? 0,
          dailyDate: today,
          weeklyCompletions: data.weeklyCompletions,
          unlockedBadges: data.unlockedBadges,
          modePreference: data.modePreference,
          resolvedMode: data.resolvedMode,
          autoEnabled: data.autoEnabled,
          autoSessionCompletions: 0,
          pendingAutoBloom: false,
          comboCount: 0,
          comboExpiresAt: 0,
          announcement: `Imported ${data.tasks.length} tasks successfully`,
        });
        return { ok: true, count: data.tasks.length };
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        filter: state.filter,
        modePreference: state.modePreference,
        resolvedMode: state.resolvedMode,
        autoEnabled: state.autoEnabled,
        autoSessionCompletions: state.autoSessionCompletions,
        xp: state.xp,
        streak: state.streak,
        lastActiveDate: state.lastActiveDate,
        totalCompleted: state.totalCompleted,
        focusCompleted: state.focusCompleted,
        zenCompletions: state.zenCompletions,
        comboCount: state.comboCount,
        comboExpiresAt: state.comboExpiresAt,
        dailyGoal: state.dailyGoal,
        dailyCompleted: state.dailyCompleted,
        dailyDate: state.dailyDate,
        weeklyCompletions: state.weeklyCompletions,
        unlockedBadges: state.unlockedBadges,
        soundEnabled: state.soundEnabled,
      }),
      migrate: (persistedState: unknown) => {
        if (!persistedState || typeof persistedState !== 'object') {
          return buildInitialData();
        }
        return persistedState as TaskStoreState;
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          syncDomMode(state.resolvedMode);
        }
      },
    },
  ),
);

export function selectFilteredTasks(state: Pick<TaskStoreState, 'tasks' | 'filter' | 'searchQuery'>): Task[] {
  const q = state.searchQuery.trim().toLowerCase();
  return [...state.tasks]
    .sort((a, b) => a.order - b.order)
    .filter((task) => {
      if (state.filter === 'active' && task.completed) return false;
      if (state.filter === 'completed' && !task.completed) return false;
      if (state.filter === 'boss' && (task.priority !== 'high' || task.completed)) return false;
      if (q) {
        const hay = `${task.title} ${task.notes ?? ''} ${task.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
}
