import { useAutoAnimate } from '@formkit/auto-animate/react';
import { CheckCircle2 } from 'lucide-react';
import { ZenTaskRow } from '@/components/zen/ZenTaskRow';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { selectFilteredTasks, useTaskStore } from '@/store/useTaskStore';

export function ZenTaskList() {
  const tasks = useTaskStore((s) => s.tasks);
  const filter = useTaskStore((s) => s.filter);
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const setFilter = useTaskStore((s) => s.setFilter);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);
  const reducedMotion = useReducedMotion();

  const [listRef] = useAutoAnimate<HTMLUListElement>({
    duration: reducedMotion ? 0 : 140,
    easing: 'ease-out',
  });

  const filtered = selectFilteredTasks({ tasks, filter, searchQuery });

  if (filtered.length === 0) {
    const isFiltered = filter !== 'all' || searchQuery.trim().length > 0;
    return (
      <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-14 text-center">
        <CheckCircle2 className="h-8 w-8 text-ink-subtle/70" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-ink">
          {isFiltered ? 'No matching tasks' : 'Quiet and clear'}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          {isFiltered ? 'Reset filters to see everything.' : 'Press N to add a task.'}
        </p>
        {isFiltered && (
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[40px] rounded-lg border border-line bg-surface px-3.5 text-xs font-medium text-ink hover:bg-surface-hover"
          >
            Show all
          </button>
        )}
      </div>
    );
  }

  return (
    <ul
      ref={listRef}
      aria-label="Task list"
      className="mt-4 divide-y divide-line/60 border-y border-line/60"
    >
      {filtered.map((task) => (
        <ZenTaskRow key={task.id} task={task} />
      ))}
    </ul>
  );
}
