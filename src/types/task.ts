export type Priority = 'low' | 'medium' | 'high';

export type ResolvedMode = 'zen' | 'arcade';

export type ModePreference = 'zen' | 'auto' | 'arcade';

export type TaskFilter = 'all' | 'active' | 'boss' | 'completed';

export type BadgeId =
  | 'first-step'
  | 'combo-master'
  | 'focus-knight'
  | 'zen-minimalist'
  | 'zero-inbox'
  | 'streak-starter'
  | 'quest-collector'
  | 'boss-slayer';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  priority: Priority;
  tags: string[];
  dueDate?: string; // YYYY-MM-DD
  subtasks: Subtask[];
  createdAt: string;
  completedAt?: string;
  order: number;
}

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  description: string;
  icon: 'sparkles' | 'flame' | 'timer' | 'feather' | 'check-check' | 'zap' | 'trophy' | 'swords';
  accent: 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose';
}

export const PRIORITY_XP: Record<Priority, number> = {
  low: 15,
  medium: 25,
  high: 45,
};

export const LEVEL_XP_STEP = 120;
export const AUTO_BLOOM_THRESHOLD = 3;
export const COMBO_WINDOW_MS = 90_000;
export const FOCUS_BONUS_XP = 50;
export const STORE_VERSION = 1;

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-step',
    name: 'First Step',
    description: 'Complete your first task in ZenQuest.',
    icon: 'sparkles',
    accent: 'cyan',
  },
  {
    id: 'combo-master',
    name: 'Combo Master',
    description: 'Reach a 2x+ momentum combo by completing tasks rapidly.',
    icon: 'flame',
    accent: 'amber',
  },
  {
    id: 'focus-knight',
    name: 'Focus Knight',
    description: 'Finish a Focus Boss Timer sprint.',
    icon: 'timer',
    accent: 'violet',
  },
  {
    id: 'zen-minimalist',
    name: 'Zen Minimalist',
    description: 'Complete 3 tasks quietly while inside Zen Mode.',
    icon: 'feather',
    accent: 'emerald',
  },
  {
    id: 'zero-inbox',
    name: 'Zero Inbox',
    description: 'Clear every active task in your workspace.',
    icon: 'check-check',
    accent: 'emerald',
  },
  {
    id: 'streak-starter',
    name: 'Streak Starter',
    description: 'Maintain a 2+ day completion streak.',
    icon: 'zap',
    accent: 'amber',
  },
  {
    id: 'quest-collector',
    name: 'Quest Collector',
    description: 'Complete 10 total tasks across all modes.',
    icon: 'trophy',
    accent: 'cyan',
  },
  {
    id: 'boss-slayer',
    name: 'Boss Slayer',
    description: 'Complete a high-priority Boss Task.',
    icon: 'swords',
    accent: 'rose',
  },
];

export interface GamificationEvent {
  id: number;
  type: 'task-complete' | 'level-up' | 'badge' | 'boss-clear' | 'auto-bloom';
  xpEarned?: number;
  level?: number;
  badgeId?: BadgeId;
  comboMultiplier?: number;
  message: string;
}

export interface ExportPayload {
  schemaVersion: number;
  exportedAt: string;
  app: 'zenquest';
  data: {
    tasks: Task[];
    xp: number;
    streak: number;
    lastActiveDate: string | null;
    totalCompleted: number;
    focusCompleted: number;
    zenCompletions: number;
    dailyGoal: number;
    weeklyCompletions: Record<string, number>;
    unlockedBadges: BadgeId[];
    modePreference: ModePreference;
    resolvedMode: ResolvedMode;
    autoEnabled: boolean;
  };
}

export function getLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.max(0, xp) / LEVEL_XP_STEP) + 1);
}

export function getXpProgress(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
} {
  const safeXp = Math.max(0, xp);
  const level = getLevelFromXp(safeXp);
  const currentLevelXp = safeXp % LEVEL_XP_STEP;
  const percent = Math.min(100, Math.round((currentLevelXp / LEVEL_XP_STEP) * 100));
  return {
    level,
    currentLevelXp,
    nextLevelXp: LEVEL_XP_STEP,
    percent,
  };
}

export function getComboMultiplier(comboCount: number): number {
  if (comboCount >= 5) return 3;
  if (comboCount >= 3) return 2;
  if (comboCount >= 2) return 1.5;
  return 1;
}

export function getTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(base: Date, days: number): string {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return getTodayIso(next);
}
