import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';
import { COMBO_WINDOW_MS, getComboMultiplier } from '@/types/task';

export function ComboMeter() {
  const comboCount = useTaskStore((s) => s.comboCount);
  const comboExpiresAt = useTaskStore((s) => s.comboExpiresAt);
  const decayComboIfExpired = useTaskStore((s) => s.decayComboIfExpired);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (comboCount <= 0 || comboExpiresAt <= 0) return;

    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (comboExpiresAt <= current) {
        decayComboIfExpired(current);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [comboCount, comboExpiresAt, decayComboIfExpired]);

  const remainingMs =
    comboCount > 0 && comboExpiresAt > 0 ? Math.max(0, comboExpiresAt - nowMs) : 0;

  if (comboCount <= 0 || remainingMs <= 0) return null;

  const multiplier = getComboMultiplier(comboCount);
  const pct = Math.max(0, Math.min(100, (remainingMs / COMBO_WINDOW_MS) * 100));
  const secondsLeft = Math.ceil(remainingMs / 1000);

  return (
    <div
      data-testid="combo-meter"
      aria-live="polite"
      className="arcade-card zq-combo-pulse flex items-center gap-3 border-amber-neon/45 bg-gradient-to-r from-amber-neon/12 via-violet-neon/10 to-cyan-neon/12 px-4 py-2.5"
    >
      <Flame className="h-4 w-4 shrink-0 text-amber-neon" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="font-semibold text-amber-neon">
            {multiplier}x Momentum Combo · {comboCount} streak
          </span>
          <span className="text-[11px] text-ink-muted tabular-nums">{secondsLeft}s left</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-neon via-rose-neon to-violet-neon transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
