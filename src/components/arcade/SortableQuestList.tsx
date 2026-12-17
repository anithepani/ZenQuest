import { useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  GripVertical,
  Hash,
  Pencil,
  RotateCcw,
  Search,
  Swords,
  Timer,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { downloadBackupJson } from '@/utils/backup';
import { selectFilteredTasks, useTaskStore } from '@/store/useTaskStore';
import { PRIORITY_XP, type Priority, type Task, type TaskFilter } from '@/types/task';
import { cn } from '@/utils/cn';
import { formatDueDate } from '@/utils/taskParser';

const FILTER_TABS: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'boss', label: 'Boss Tasks' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITY_STYLE: Record<Priority, { label: string; badge: string }> = {
  low: {
    label: 'Side',
    badge: 'border-emerald-neon/35 bg-emerald-neon/10 text-emerald-neon',
  },
  medium: {
    label: 'Main',
    badge: 'border-cyan-neon/35 bg-cyan-neon/10 text-cyan-neon',
  },
  high: {
    label: 'Boss',
    badge: 'border-rose-neon/45 bg-rose-neon/15 text-rose-neon',
  },
};

function SortableQuestCard({ task }: { task: Task }) {
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const toggleSubtask = useTaskStore((s) => s.toggleSubtask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const undoDelete = useTaskStore((s) => s.undoDelete);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const setActiveFocusTask = useTaskStore((s) => s.setActiveFocusTask);

  const [expanded, setExpanded] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const due = formatDueDate(task.dueDate);
  const meta = PRIORITY_STYLE[task.priority];
  const xpValue = PRIORITY_XP[task.priority];
  const doneSubs = task.subtasks.filter((s) => s.completed).length;

  const handleDelete = () => {
    deleteTask(task.id);
    toast(`Deleted "${task.title}"`, {
      action: { label: 'Undo', onClick: () => undoDelete() },
      duration: 5000,
    });
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      data-testid={`arcade-task-${task.id}`}
      className={cn(
        'arcade-card group transition-shadow',
        task.priority === 'high' && !task.completed && 'border-rose-neon/35',
        isDragging && 'z-20 border-cyan-neon/70 shadow-[0_0_28px_rgba(34,211,238,0.28)]',
        task.completed && 'border-line/60 bg-surface-muted/45',
      )}
    >
      <div className="flex items-start gap-1.5 p-2.5 sm:items-center sm:gap-2 sm:p-3">
        {/* Accessible drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Reorder "${task.title}"`}
          className="touch-target flex shrink-0 cursor-grab items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted hover:text-cyan-neon active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Tactile checkbox */}
        <button
          type="button"
          onClick={() => toggleTask(task.id)}
          aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Complete "${task.title}"`}
          aria-pressed={task.completed}
          className="touch-target flex shrink-0 items-center justify-center rounded-lg"
        >
          <span
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-150',
              task.completed
                ? 'border-emerald-neon bg-emerald-neon text-[#06131a]'
                : task.priority === 'high'
                  ? 'border-rose-neon/75 bg-rose-neon/10 hover:bg-rose-neon/25'
                  : 'border-cyan-neon/65 bg-surface-muted hover:border-cyan-neon',
            )}
          >
            {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />}
          </span>
        </button>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTaskId(task.id)}
              className={cn(
                'text-left text-sm font-medium text-ink transition hover:text-cyan-neon sm:text-[15px]',
                task.completed && 'line-through text-ink-muted',
              )}
            >
              {task.title}
            </button>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium',
                meta.badge,
              )}
            >
              {task.priority === 'high' && <Swords className="h-3 w-3" aria-hidden="true" />}
              {meta.label} · +{xpValue} XP
            </span>

            {due && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium',
                  due.isOverdue
                    ? 'border-rose-neon/40 bg-rose-neon/12 text-rose-neon'
                    : 'border-line bg-surface-muted text-ink-muted',
                )}
              >
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {due.label}
              </span>
            )}

            {task.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-0.5 rounded-full border border-violet-neon/30 bg-violet-neon/10 px-2 py-0.5 text-violet-neon"
              >
                <Hash className="h-2.5 w-2.5" aria-hidden="true" />
                {tag}
              </span>
            ))}

            {task.subtasks.length > 0 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-muted px-2 py-0.5 text-ink-muted hover:text-ink"
              >
                {doneSubs}/{task.subtasks.length} steps
                {expanded ? (
                  <ChevronUp className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3 w-3" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Rich inline controls */}
        <div className="flex shrink-0 items-center gap-0.5">
          {!task.completed && (
            <button
              type="button"
              onClick={() => setActiveFocusTask(task.id)}
              aria-label={`Start focus sprint on "${task.title}"`}
              title="Start Focus Boss Sprint (+50 XP)"
              className="touch-target inline-flex items-center justify-center rounded-lg text-violet-neon transition hover:bg-violet-neon/15"
            >
              <Timer className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSelectedTaskId(task.id)}
            aria-label={`Edit "${task.title}"`}
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink sm:inline-flex"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            aria-label={`Delete "${task.title}"`}
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-rose-neon/15 hover:text-rose-neon sm:inline-flex"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Expandable subtasks */}
      {expanded && task.subtasks.length > 0 && (
        <ul className="space-y-1 border-t border-line/70 px-4 py-2.5">
          {task.subtasks.map((st) => (
            <li key={st.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleSubtask(task.id, st.id)}
                aria-label={st.completed ? `Mark "${st.title}" incomplete` : `Complete "${st.title}"`}
                className="flex min-h-[36px] flex-1 items-center gap-2.5 rounded-lg px-1 text-left text-xs hover:bg-surface-muted/60"
              >
                <span
                  className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                    st.completed
                      ? 'border-emerald-neon bg-emerald-neon text-[#06131a]'
                      : 'border-line-strong bg-surface-muted',
                  )}
                >
                  {st.completed && <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />}
                </span>
                <span className={cn('text-ink-muted', st.completed && 'line-through opacity-70')}>
                  {st.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function SortableQuestList() {
  const tasks = useTaskStore((s) => s.tasks);
  const filter = useTaskStore((s) => s.filter);
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const setFilter = useTaskStore((s) => s.setFilter);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);
  const reorderTasks = useTaskStore((s) => s.reorderTasks);
  const clearCompleted = useTaskStore((s) => s.clearCompleted);
  const resetDemoData = useTaskStore((s) => s.resetDemoData);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const filtered = selectFilteredTasks({ tasks, filter, searchQuery });

  const counts: Record<TaskFilter, number> = {
    all: tasks.length,
    active: tasks.filter((t) => !t.completed).length,
    boss: tasks.filter((t) => t.priority === 'high' && !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    reorderTasks(String(active.id), String(over.id));
  };

  return (
    <section aria-label="Arcade quest board" className="space-y-3">
      {/* Rich controls bar: filter tabs + search + utility buttons */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter quests"
          className="flex flex-wrap items-center gap-1.5"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.value)}
                className={cn(
                  'inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition',
                  active
                    ? 'border-cyan-neon/65 bg-cyan-neon/15 text-cyan-neon shadow-[0_0_12px_rgba(34,211,238,0.18)]'
                    : 'border-line bg-surface-muted/70 text-ink-muted hover:text-ink',
                )}
              >
                {tab.label}
                <span className="rounded-full bg-black/25 px-1.5 py-0.5 text-[10px] tabular-nums">
                  {counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-44">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search quests…"
              aria-label="Search quests"
              className="min-h-[38px] w-full rounded-full border border-line bg-surface-muted/80 pr-3 pl-8 text-xs text-ink placeholder:text-ink-subtle focus:border-cyan-neon/60 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={downloadBackupJson}
            aria-label="Export JSON backup"
            title="Export JSON"
            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-line bg-surface-muted text-ink-muted hover:border-cyan-neon/50 hover:text-cyan-neon"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {counts.completed > 0 && (
            <button
              type="button"
              onClick={() => {
                const n = clearCompleted();
                if (n > 0) toast.info(`Cleared ${n} completed quests`);
              }}
              className="min-h-[38px] shrink-0 rounded-full border border-line bg-surface-muted px-3 text-xs font-medium text-ink-muted hover:text-ink"
            >
              Clear done
            </button>
          )}
        </div>
      </div>

      {/* Sortable Quest List */}
      {filtered.length === 0 ? (
        <div className="arcade-card flex flex-col items-center justify-center border-dashed py-12 text-center">
          <Swords className="h-8 w-8 text-violet-neon/75" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-ink">No quests match this view</p>
          <p className="mt-1 text-xs text-ink-muted">
            Switch filter tabs or launch a new quest above.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="min-h-[38px] rounded-lg border border-cyan-neon/45 bg-cyan-neon/10 px-3 text-xs font-medium text-cyan-neon"
            >
              Reset filters
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                toast.success('Demo quests restored');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-surface-muted px-3 text-xs font-medium text-ink-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore demo
            </button>
          </div>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filtered.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <ul aria-label="Sortable quest list" className="space-y-2.5">
              {filtered.map((task) => (
                <SortableQuestCard key={task.id} task={task} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </section>
  );
}
