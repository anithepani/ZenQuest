import { Check, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTaskStore } from '@/store/useTaskStore';
import type { Task } from '@/types/task';
import { cn } from '@/utils/cn';
import { formatDueDate } from '@/utils/taskParser';

interface ZenTaskRowProps {
  task: Task;
}

/**
 * Zen Mode Task Row (Requirement Set 1):
 * Displays strictly [Checkbox] [Title] [Subtle Due/Priority Pill] at rest.
 * Desktop reveals subtle icon actions on hover/focus; tapping the title opens
 * the Radix slide-up detail sheet on both mobile and desktop (no hover-only dead ends).
 */
export function ZenTaskRow({ task }: ZenTaskRowProps) {
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const undoDelete = useTaskStore((s) => s.undoDelete);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);

  const due = formatDueDate(task.dueDate);
  const pillLabel = due ? due.label : task.priority === 'high' ? 'High' : null;
  const pillIsUrgent = Boolean(due?.isOverdue) || (task.priority === 'high' && !task.completed);

  const handleDelete = () => {
    deleteTask(task.id);
    toast(`Deleted "${task.title}"`, {
      action: {
        label: 'Undo',
        onClick: () => undoDelete(),
      },
      duration: 5000,
    });
  };

  return (
    <li
      data-testid={`zen-task-${task.id}`}
      className={cn(
        'group flex items-center gap-1 rounded-xl border border-transparent px-1 py-1 transition-colors duration-150 hover:border-line hover:bg-surface',
        task.completed && 'bg-surface-muted/40',
      )}
    >
      {/* Checkbox with >=44x44px accessible hit target */}
      <button
        type="button"
        onClick={() => toggleTask(task.id)}
        aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Complete "${task.title}"`}
        aria-pressed={task.completed}
        className="touch-target flex shrink-0 items-center justify-center rounded-lg"
      >
        <span
          className={cn(
            'flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-150',
            task.completed
              ? 'border-accent bg-accent text-accent-ink'
              : 'border-line-strong bg-surface group-hover:border-ink-muted',
          )}
        >
          {task.completed && <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />}
        </span>
      </button>

      {/* Clicking title opens Radix bottom-sheet / edit modal */}
      <button
        type="button"
        onClick={() => setSelectedTaskId(task.id)}
        className="flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-3 rounded-lg pr-2 text-left"
      >
        <span
          className={cn(
            'truncate text-[15px] leading-snug text-ink',
            task.completed && 'line-through text-ink-muted',
          )}
        >
          {task.title}
        </span>

        {pillLabel && (
          <span
            className={cn(
              'shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
              pillIsUrgent
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-line bg-surface-muted text-ink-muted',
            )}
          >
            {pillLabel}
          </span>
        )}
      </button>

      {/* Subtle desktop-only progressive disclosure actions */}
      <div className="hidden items-center gap-0.5 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 sm:flex">
        <button
          type="button"
          onClick={() => setSelectedTaskId(task.id)}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted hover:text-ink"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleDelete}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-subtle hover:bg-rose-50 hover:text-rose-700"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
