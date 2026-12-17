import { useState, type FormEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Calendar, Check, Hash, Plus, Timer, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useTaskStore } from '@/store/useTaskStore';
import type { Priority, ResolvedMode, Task } from '@/types/task';
import { cn } from '@/utils/cn';

const PRIORITY_OPTIONS: Array<{ value: Priority; label: string }> = [
  { value: 'low', label: 'Low · Side' },
  { value: 'medium', label: 'Medium · Main' },
  { value: 'high', label: 'High · Boss' },
];

function TaskDetailForm({
  task,
  resolvedMode,
  onClose,
}: {
  task: Task;
  resolvedMode: ResolvedMode;
  onClose: () => void;
}) {
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const undoDelete = useTaskStore((s) => s.undoDelete);
  const addSubtask = useTaskStore((s) => s.addSubtask);
  const toggleSubtask = useTaskStore((s) => s.toggleSubtask);
  const deleteSubtask = useTaskStore((s) => s.deleteSubtask);
  const setActiveFocusTask = useTaskStore((s) => s.setActiveFocusTask);
  const setModePreference = useTaskStore((s) => s.setModePreference);

  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes ?? '');
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate ?? '');
  const [tagsInput, setTagsInput] = useState(task.tags.join(', '));
  const [newSubtask, setNewSubtask] = useState('');

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const tags = tagsInput
      .split(',')
      .map((t) => t.replace(/^#/, '').trim().toLowerCase())
      .filter(Boolean);
    updateTask(task.id, {
      title: title.trim() || task.title,
      notes: notes.trim() || undefined,
      priority,
      dueDate: dueDate || undefined,
      tags,
    });
    toast.success('Changes saved');
    onClose();
  };

  const handleDelete = () => {
    const removedTitle = task.title;
    deleteTask(task.id);
    toast(`Deleted "${removedTitle}"`, {
      action: {
        label: 'Undo',
        onClick: () => undoDelete(),
      },
      duration: 5000,
    });
  };

  const handleAddSubtask = (event: FormEvent) => {
    event.preventDefault();
    if (!newSubtask.trim()) return;
    addSubtask(task.id, newSubtask);
    setNewSubtask('');
  };

  const handleStartFocus = () => {
    if (resolvedMode !== 'arcade') {
      setModePreference('arcade');
    }
    setActiveFocusTask(task.id);
    onClose();
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label htmlFor="zq-edit-title" className="mb-1.5 block text-xs font-medium text-ink-muted">
            Title
          </label>
          <input
            id="zq-edit-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="min-h-[44px] w-full rounded-xl border border-line bg-surface-muted px-3 text-sm text-ink focus:border-line-strong focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="zq-edit-notes" className="mb-1.5 block text-xs font-medium text-ink-muted">
            Notes
          </label>
          <textarea
            id="zq-edit-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional details or links..."
            className="w-full resize-none rounded-xl border border-line bg-surface-muted px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-line-strong focus:outline-none"
          />
        </div>

        <fieldset>
          <legend className="mb-1.5 text-xs font-medium text-ink-muted">Priority / XP Tier</legend>
          <div className="grid grid-cols-3 gap-2">
            {PRIORITY_OPTIONS.map((opt) => {
              const active = priority === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPriority(opt.value)}
                  aria-pressed={active}
                  className={cn(
                    'min-h-[44px] rounded-xl border px-2 text-xs font-medium transition',
                    active
                      ? resolvedMode === 'arcade'
                        ? 'border-cyan-neon/70 bg-cyan-neon/15 text-cyan-neon'
                        : 'border-accent bg-accent text-accent-ink'
                      : 'border-line bg-surface-muted text-ink-muted hover:text-ink',
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="zq-edit-date"
              className="mb-1.5 flex items-center gap-1 text-xs font-medium text-ink-muted"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Due Date
            </label>
            <input
              id="zq-edit-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-line bg-surface-muted px-3 text-sm text-ink focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="zq-edit-tags"
              className="mb-1.5 flex items-center gap-1 text-xs font-medium text-ink-muted"
            >
              <Hash className="h-3.5 w-3.5" aria-hidden="true" />
              Tags (comma separated)
            </label>
            <input
              id="zq-edit-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="uni, lab14"
              className="min-h-[44px] w-full rounded-xl border border-line bg-surface-muted px-3 text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line px-3 text-xs font-medium text-rose-neon transition hover:border-rose-neon/50 hover:bg-rose-neon/10"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </button>
            {!task.completed && (
              <button
                type="button"
                onClick={handleStartFocus}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-violet-neon/40 bg-violet-neon/10 px-3 text-xs font-medium text-violet-neon transition hover:bg-violet-neon/20"
              >
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                Focus (+50 XP)
              </button>
            )}
          </div>

          <button
            type="submit"
            className={cn(
              'inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 text-sm font-semibold transition',
              resolvedMode === 'arcade'
                ? 'bg-gradient-to-r from-cyan-neon to-violet-neon text-accent-ink hover:brightness-110'
                : 'bg-accent text-accent-ink hover:opacity-90',
            )}
          >
            Save
          </button>
        </div>
      </form>

      {/* Subtasks section */}
      <div className="border-t border-line pt-4">
        <p className="mb-2 text-xs font-medium text-ink-muted">
          Subtasks ({task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length})
        </p>

        <ul className="space-y-1">
          {task.subtasks.map((st) => (
            <li
              key={st.id}
              className="flex items-center gap-2 rounded-lg border border-line/60 bg-surface-muted/50 px-2 py-1"
            >
              <button
                type="button"
                onClick={() => toggleSubtask(task.id, st.id)}
                aria-label={st.completed ? `Mark "${st.title}" incomplete` : `Complete "${st.title}"`}
                className="touch-target flex items-center justify-center"
              >
                <span
                  className={cn(
                    'flex h-4 w-4 items-center justify-center rounded border',
                    st.completed
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-line-strong bg-surface',
                  )}
                >
                  {st.completed && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                </span>
              </button>
              <span
                className={cn(
                  'flex-1 text-xs text-ink',
                  st.completed && 'line-through text-ink-muted',
                )}
              >
                {st.title}
              </span>
              <button
                type="button"
                onClick={() => deleteSubtask(task.id, st.id)}
                aria-label={`Remove subtask "${st.title}"`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-subtle hover:text-rose-neon"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleAddSubtask} className="mt-2 flex gap-2">
          <input
            type="text"
            value={newSubtask}
            onChange={(e) => setNewSubtask(e.target.value)}
            placeholder="Add subtask..."
            aria-label="New subtask title"
            className="min-h-[44px] flex-1 rounded-xl border border-line bg-surface-muted px-3 text-xs text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Add subtask"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-line bg-surface-muted text-ink hover:bg-surface-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * Accessible task detail & editing overlay built with Radix Dialog + Tailwind.
 * Renders as a thumb-friendly slide-up bottom sheet on mobile (<640px) and
 * a crisp centered dialog on desktop (sm:) — zero vaul dependency.
 */
export function TaskDetailSheet() {
  const selectedTaskId = useTaskStore((s) => s.selectedTaskId);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const task = useTaskStore((s) => s.tasks.find((t) => t.id === selectedTaskId));
  const resolvedMode = useTaskStore((s) => s.resolvedMode);

  return (
    <Dialog.Root
      open={Boolean(task)}
      onOpenChange={(open) => {
        if (!open) setSelectedTaskId(null);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            'fixed right-0 bottom-0 left-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-2xl border p-5 shadow-2xl',
            'zq-sheet-in sm:zq-dialog-in sm:top-1/2 sm:right-auto sm:bottom-auto sm:left-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:p-6',
            resolvedMode === 'arcade'
              ? 'border-line-strong/60 bg-[#101322] text-ink'
              : 'border-line bg-surface text-ink',
          )}
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong sm:hidden"
          />

          <div className="mb-4 flex items-center justify-between gap-2">
            <Dialog.Title className="text-base font-semibold text-ink">Edit Task</Dialog.Title>
            <Dialog.Close
              aria-label="Close task details"
              className="touch-target inline-flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>

          {task && (
            <TaskDetailForm
              key={task.id}
              task={task}
              resolvedMode={resolvedMode}
              onClose={() => setSelectedTaskId(null)}
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
