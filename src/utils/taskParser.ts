import {
  addDaysIso,
  BADGE_DEFINITIONS,
  getTodayIso,
  STORE_VERSION,
  type BadgeId,
  type ExportPayload,
  type ModePreference,
  type Priority,
  type ResolvedMode,
  type Subtask,
  type Task,
} from '@/types/task';

export interface ParsedTaskInput {
  title: string;
  priority: Priority;
  tags: string[];
  dueDate?: string;
}

const VALID_PRIORITIES = new Set<Priority>(['low', 'medium', 'high']);
const VALID_MODES = new Set<ResolvedMode>(['zen', 'arcade']);
const VALID_PREFS = new Set<ModePreference>(['zen', 'auto', 'arcade']);
const VALID_BADGES = new Set<BadgeId>(BADGE_DEFINITIONS.map((b) => b.id));
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses natural-language quick-capture tokens without cluttering the UI with dropdowns.
 * Examples:
 * - "Finish Lab 14 !high #uni @today"
 * - "Review pull requests !med #team @tomorrow"
 * - "Water desk plant !side #home @2026-12-20"
 */
export function parseQuickTaskInput(raw: string, now: Date = new Date()): ParsedTaskInput {
  let priority: Priority = 'medium';
  let dueDate: string | undefined;
  const tagSet = new Set<string>();

  const tokens = raw.trim().split(/\s+/).filter(Boolean);
  const titleParts: string[] = [];

  for (const token of tokens) {
    const lower = token.toLowerCase();

    // Priority markers
    if (/^!(high|h|boss|p1|urgent)$/.test(lower)) {
      priority = 'high';
      continue;
    }
    if (/^!(medium|med|m|main|p2)$/.test(lower)) {
      priority = 'medium';
      continue;
    }
    if (/^!(low|l|side|p3)$/.test(lower)) {
      priority = 'low';
      continue;
    }

    // Tag markers
    if (/^#[a-z0-9][a-z0-9_-]{0,20}$/i.test(token)) {
      if (tagSet.size < 4) {
        tagSet.add(lower.slice(1));
      }
      continue;
    }

    // Due date markers
    if (lower === '@today') {
      dueDate = getTodayIso(now);
      continue;
    }
    if (lower === '@tomorrow' || lower === '@tmrw') {
      dueDate = addDaysIso(now, 1);
      continue;
    }
    if (lower === '@next-week' || lower === '@nextweek' || lower === '@week') {
      dueDate = addDaysIso(now, 7);
      continue;
    }
    if (lower.startsWith('@') && ISO_DATE_RE.test(lower.slice(1))) {
      const candidate = lower.slice(1);
      if (isValidCalendarDate(candidate)) {
        dueDate = candidate;
        continue;
      }
    }

    titleParts.push(token);
  }

  const title = titleParts.join(' ').trim();

  return {
    title,
    priority,
    tags: Array.from(tagSet),
    dueDate,
  };
}

export function isValidCalendarDate(iso: string): boolean {
  if (!ISO_DATE_RE.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function formatDueDate(
  isoDate?: string,
  now: Date = new Date(),
): { label: string; isOverdue: boolean; isToday: boolean } | null {
  if (!isoDate || !isValidCalendarDate(isoDate)) return null;
  const today = getTodayIso(now);
  const tomorrow = addDaysIso(now, 1);

  if (isoDate === today) {
    return { label: 'Today', isOverdue: false, isToday: true };
  }
  if (isoDate === tomorrow) {
    return { label: 'Tomorrow', isOverdue: false, isToday: false };
  }

  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const isOverdue = isoDate < today;
  return { label: isOverdue ? `${label}` : label, isOverdue, isToday: false };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidSubtask(value: unknown): value is Subtask {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    typeof value.completed === 'boolean'
  );
}

function isValidTask(value: unknown): value is Task {
  if (!isPlainObject(value)) return false;
  if (typeof value.id !== 'string' || value.id.length === 0) return false;
  if (typeof value.title !== 'string' || value.title.trim().length === 0) return false;
  if (typeof value.completed !== 'boolean') return false;
  if (typeof value.priority !== 'string' || !VALID_PRIORITIES.has(value.priority as Priority)) {
    return false;
  }
  if (!Array.isArray(value.tags) || !value.tags.every((t) => typeof t === 'string')) {
    return false;
  }
  if (value.dueDate !== undefined) {
    if (typeof value.dueDate !== 'string' || !isValidCalendarDate(value.dueDate)) {
      return false;
    }
  }
  if (value.notes !== undefined && typeof value.notes !== 'string') return false;
  if (!Array.isArray(value.subtasks) || !value.subtasks.every(isValidSubtask)) return false;
  if (typeof value.createdAt !== 'string' || value.createdAt.length === 0) return false;
  if (value.completedAt !== undefined && typeof value.completedAt !== 'string') return false;
  if (typeof value.order !== 'number' || !Number.isFinite(value.order)) return false;
  return true;
}

export type ImportValidationResult =
  | { ok: true; payload: ExportPayload }
  | { ok: false; error: string };

/**
 * Strictly validates an untrusted JSON import payload before touching store state.
 */
export function validateImportPayload(raw: unknown): ImportValidationResult {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Import file must be a JSON object.' };
  }

  if (raw.app !== 'zenquest') {
    return { ok: false, error: 'Invalid backup file: expected "app": "zenquest".' };
  }

  if (typeof raw.schemaVersion !== 'number' || raw.schemaVersion !== STORE_VERSION) {
    return {
      ok: false,
      error: `Unsupported schema version (expected v${STORE_VERSION}).`,
    };
  }

  if (typeof raw.exportedAt !== 'string') {
    return { ok: false, error: 'Missing exportedAt timestamp.' };
  }

  if (!isPlainObject(raw.data)) {
    return { ok: false, error: 'Missing data object in backup file.' };
  }

  const d = raw.data;

  if (!Array.isArray(d.tasks) || !d.tasks.every(isValidTask)) {
    return { ok: false, error: 'One or more tasks in the import file have an invalid shape.' };
  }

  // Ensure unique task IDs
  const seenIds = new Set<string>();
  for (const task of d.tasks) {
    if (seenIds.has(task.id)) {
      return { ok: false, error: `Duplicate task ID detected: "${task.id}".` };
    }
    seenIds.add(task.id);
  }

  const numericFields = ['xp', 'streak', 'totalCompleted', 'focusCompleted', 'zenCompletions', 'dailyGoal'] as const;
  for (const field of numericFields) {
    const val = d[field];
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
      return { ok: false, error: `Invalid numeric value for "${field}".` };
    }
  }

  if (d.lastActiveDate !== null && (typeof d.lastActiveDate !== 'string' || !isValidCalendarDate(d.lastActiveDate))) {
    return { ok: false, error: 'Invalid lastActiveDate value.' };
  }

  if (!isPlainObject(d.weeklyCompletions)) {
    return { ok: false, error: 'weeklyCompletions must be a date-to-count map.' };
  }
  for (const [k, v] of Object.entries(d.weeklyCompletions)) {
    if (!isValidCalendarDate(k) || typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      return { ok: false, error: `Invalid weeklyCompletions entry for "${k}".` };
    }
  }

  if (
    !Array.isArray(d.unlockedBadges) ||
    !d.unlockedBadges.every((b) => typeof b === 'string' && VALID_BADGES.has(b as BadgeId))
  ) {
    return { ok: false, error: 'Invalid badge identifier in unlockedBadges.' };
  }

  if (typeof d.modePreference !== 'string' || !VALID_PREFS.has(d.modePreference as ModePreference)) {
    return { ok: false, error: 'Invalid modePreference value.' };
  }

  if (typeof d.resolvedMode !== 'string' || !VALID_MODES.has(d.resolvedMode as ResolvedMode)) {
    return { ok: false, error: 'Invalid resolvedMode value.' };
  }

  if (typeof d.autoEnabled !== 'boolean') {
    return { ok: false, error: 'Invalid autoEnabled flag.' };
  }

  return { ok: true, payload: raw as unknown as ExportPayload };
}
