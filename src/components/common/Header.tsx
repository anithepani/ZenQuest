import { ModeSwitcher } from '@/components/common/ModeSwitcher';
import { useTaskStore } from '@/store/useTaskStore';
import { cn } from '@/utils/cn';

export function Header() {
  const tasks = useTaskStore((s) => s.tasks);
  const resolvedMode = useTaskStore((s) => s.resolvedMode);
  const activeCount = tasks.filter((t) => !t.completed).length;

  return (
    <header className="flex items-center justify-between gap-2 pt-5 pb-4 sm:gap-4 sm:pt-8 sm:pb-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
        <span
          className={cn(
            'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-shadow',
            resolvedMode === 'arcade'
              ? 'border-cyan-neon/40 bg-[#141624] shadow-[0_0_18px_rgba(34,211,238,0.28)]'
              : 'border-line bg-surface shadow-xs',
          )}
          aria-hidden="true"
        >
          <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
            <defs>
              <clipPath id="zq-logo-clip">
                <rect width="32" height="32" rx="8" />
              </clipPath>
            </defs>
            <g clipPath="url(#zq-logo-clip)">
              <rect width="32" height="32" fill="#fafaf9" />
              <polygon points="32,0 32,32 0,32" fill="#09090f" />
              <circle cx="16" cy="16" r="9.5" fill="#141624" stroke="#22d3ee" strokeWidth="1.8" />
              <path
                d="M11.8 16.2 L14.8 19.2 L20.4 13"
                fill="none"
                stroke="#fafaf9"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        </span>

        <div className="flex min-w-0 items-baseline gap-2">
          <h1
            className={cn(
              'truncate text-base font-semibold tracking-tight sm:text-lg',
              resolvedMode === 'arcade'
                ? 'bg-gradient-to-r from-ink via-cyan-neon to-violet-neon bg-clip-text text-transparent'
                : 'text-ink',
            )}
          >
            <span className="hidden min-[400px]:inline">ZenQuest</span>
            <span className="min-[400px]:hidden">ZQ</span>
          </h1>
          <span
            aria-label={`${activeCount} active tasks`}
            className={cn(
              'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums',
              resolvedMode === 'arcade'
                ? 'border border-cyan-neon/30 bg-cyan-neon/10 text-cyan-neon'
                : 'bg-surface-muted text-ink-muted',
            )}
          >
            <span key={activeCount} className="zq-count-pop inline-block">
              {activeCount}
            </span>
          </span>
        </div>
      </div>

      <ModeSwitcher />
    </header>
  );
}
