import { useMemo, useState, type FormEvent, type RefObject } from 'react';
import { Calendar, Command, Flag, Hash, Plus } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';
import { AUTO_BLOOM_THRESHOLD } from '@/types/task';
import { cn } from '@/utils/cn';
import { formatDueDate, parseQuickTaskInput } from '@/utils/taskParser';

interface QuickCaptureBarProps {
  inputRef: RefObject<HTMLInputElement | null>;
}

export function QuickCaptureBar({ inputRef }: QuickCaptureBarProps) {
  const [value, setValue] = useState('');
  const addTask = useTaskStore((s) => s.addTask);
  const resolvedMode = useTaskStore((s) => s.resolvedMode);
  const autoEnabled = useTaskStore((s) => s.autoEnabled);
  const autoSessionCompletions = useTaskStore((s) => s.autoSessionCompletions);
  const setCommandOpen = useTaskStore((s) => s.setCommandOpen);

  const preview = useMemo(() => {
    if (!value.trim()) return null;
    return parseQuickTaskInput(value);
  }, [value]);

  const hasTokens = Boolean(
    preview &&
      (preview.tags.length > 0 ||
        preview.dueDate ||
        preview.priority !== 'medium'),
  );

  const dueInfo = preview?.dueDate ? formatDueDate(preview.dueDate) : null;
  const autoPercent = Math.min(
    100,
    Math.round((autoSessionCompletions / AUTO_BLOOM_THRESHOLD) * 100),
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!value.trim()) return;
    const created = addTask(value);
    if (created) {
      setValue('');
    }
  };

  return (
    <div className="space-y-2">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Quick add task"
        className={cn(
          'relative flex items-center overflow-hidden rounded-xl border transition-all',
          resolvedMode === 'arcade'
            ? 'arcade-card border-line-strong/60 focus-within:border-cyan-neon/70 focus-within:shadow-[0_0_24px_rgba(34,211,238,0.2)]'
            : 'border-line bg-surface shadow-[var(--zq-shadow-card)] focus-within:border-line-strong',
        )}
      >
        <Plus
          className={cn(
            'ml-3.5 h-4 w-4 shrink-0',
            resolvedMode === 'arcade' ? 'text-cyan-neon' : 'text-ink-subtle',
          )}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={
            resolvedMode === 'arcade'
              ? 'New quest... (!boss #tag @today)'
              : 'Add task... (!high #tag @today)'
          }
          aria-label="Add a new task"
          data-testid="quick-add-input"
          className="min-h-[48px] w-full bg-transparent px-3 text-sm text-ink placeholder:text-ink-subtle focus:outline-none sm:text-[15px]"
        />

        <div className="mr-1.5 flex shrink-0 items-center gap-1">
          {value.trim().length > 0 && (
            <button
              type="submit"
              data-testid="quick-add-submit"
              className={cn(
                'inline-flex min-h-[38px] items-center gap-1 rounded-lg px-3 text-xs font-semibold transition sm:min-h-[34px]',
                resolvedMode === 'arcade'
                  ? 'bg-gradient-to-r from-cyan-neon to-violet-neon text-accent-ink hover:brightness-110'
                  : 'bg-accent text-accent-ink hover:opacity-90',
              )}
            >
              Add
            </button>
          )}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open command palette (Cmd+K)"
            title="Command palette (⌘K)"
            data-testid="open-command-btn"
            className={cn(
              'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-2 text-[11px] font-medium transition sm:min-h-[34px] sm:min-w-0 sm:gap-1',
              resolvedMode === 'arcade'
                ? 'border border-line text-ink-muted hover:border-cyan-neon/50 hover:text-cyan-neon'
                : 'text-ink-subtle hover:bg-surface-muted hover:text-ink',
            )}
          >
            <Command className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">K</span>
          </button>
        </div>

        {/* Subtle 2px energy line only during Auto mode in Zen */}
        {autoEnabled && resolvedMode === 'zen' && autoSessionCompletions > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-line"
          >
            <div
              className="h-full bg-gradient-to-r from-ink via-violet-neon to-cyan-neon transition-all duration-300"
              style={{ width: `${autoPercent}%` }}
            />
          </div>
        )}
      </form>

      {/* Progressive disclosure: parsed token pills appear only when typing metadata tokens */}
      {hasTokens && preview && (
        <div
          className="zq-fade-in flex flex-wrap items-center gap-1.5 px-1 text-[11px]"
          aria-live="polite"
          data-testid="quick-add-preview"
        >
          {preview.priority !== 'medium' && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium',
                preview.priority === 'high'
                  ? resolvedMode === 'arcade'
                    ? 'border-rose-neon/40 bg-rose-neon/15 text-rose-neon'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                  : resolvedMode === 'arcade'
                    ? 'border-emerald-neon/35 bg-emerald-neon/10 text-emerald-neon'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800',
              )}
            >
              <Flag className="h-3 w-3" aria-hidden="true" />
              {preview.priority === 'high' ? 'High' : 'Low'}
            </span>
          )}
          {dueInfo && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium',
                resolvedMode === 'arcade'
                  ? 'border-cyan-neon/35 bg-cyan-neon/10 text-cyan-neon'
                  : 'border-line bg-surface-muted text-ink-muted',
              )}
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {dueInfo.label}
            </span>
          )}
          {preview.tags.map((tag) => (
            <span
              key={tag}
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 font-medium',
                resolvedMode === 'arcade'
                  ? 'border-violet-neon/35 bg-violet-neon/12 text-violet-neon'
                  : 'border-line bg-surface-muted text-ink-muted',
              )}
            >
              <Hash className="h-2.5 w-2.5" aria-hidden="true" />
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
