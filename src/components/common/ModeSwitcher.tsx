import { useCallback, type MouseEvent } from 'react';
import { Feather, Sparkles, Zap } from 'lucide-react';
import { useModeTransition } from '@/hooks/useModeTransition';
import { useTaskStore } from '@/store/useTaskStore';
import type { ModePreference } from '@/types/task';
import { cn } from '@/utils/cn';

const MODES: Array<{
  value: ModePreference;
  label: string;
  icon: typeof Feather;
  hint: string;
}> = [
  { value: 'zen', label: 'Zen', icon: Feather, hint: 'Minimalist light focus mode' },
  {
    value: 'auto',
    label: 'Auto',
    icon: Sparkles,
    hint: 'Starts in Zen, blooms into Arcade after 3 tasks',
  },
  { value: 'arcade', label: 'Arcade', icon: Zap, hint: 'Dark vibrant gamified mode' },
];

export function ModeSwitcher() {
  const modePreference = useTaskStore((s) => s.modePreference);
  const resolvedMode = useTaskStore((s) => s.resolvedMode);
  const { switchMode } = useModeTransition();

  const handleSelect = useCallback(
    (pref: ModePreference, event: MouseEvent<HTMLButtonElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      switchMode(pref, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    },
    [switchMode],
  );

  return (
    <div
      role="radiogroup"
      aria-label="Workspace mode"
      className={cn(
        'inline-flex items-center rounded-full border p-0.5 transition-colors duration-150',
        resolvedMode === 'arcade'
          ? 'border-line bg-surface-muted/90 shadow-inner'
          : 'border-line bg-surface-muted',
      )}
    >
      {MODES.map(({ value, label, icon: Icon, hint }) => {
        const active = modePreference === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            title={hint}
            data-testid={`mode-btn-${value}`}
            onClick={(e) => handleSelect(value, e)}
            className={cn(
              'relative inline-flex min-h-[44px] items-center gap-1 rounded-full px-2.5 text-xs font-medium whitespace-nowrap transition-all duration-150 sm:min-h-[34px] sm:gap-1.5 sm:px-3',
              active
                ? resolvedMode === 'arcade'
                  ? 'bg-gradient-to-r from-cyan-neon to-violet-neon text-accent-ink shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                  : 'border border-line bg-surface text-ink shadow-xs'
                : 'border border-transparent text-ink-muted hover:text-ink',
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
