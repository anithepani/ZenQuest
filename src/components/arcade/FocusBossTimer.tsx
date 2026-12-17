import { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';
import { FOCUS_BONUS_XP, type Task } from '@/types/task';
import { cn } from '@/utils/cn';

const PRESETS = [
  { label: '5m Sprint', seconds: 5 * 60 },
  { label: '25m Boss', seconds: 25 * 60 },
];

function FocusBossSession({ task }: { task: Task }) {
  const setActiveFocusTask = useTaskStore((s) => s.setActiveFocusTask);
  const completeFocusSession = useTaskStore((s) => s.completeFocusSession);

  const [duration, setDuration] = useState(PRESETS[1].seconds);
  const [remaining, setRemaining] = useState(PRESETS[1].seconds);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          completeFocusSession(task.id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, task.id, completeFocusSession]);

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');
  const progress = Math.max(0, Math.min(100, ((duration - remaining) / duration) * 100));
  const r = 64;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (progress / 100) * circ;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Focus Boss Timer spotlight"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06070d]/92 p-4 backdrop-blur-md"
    >
      <div className="zq-fade-in w-full max-w-md rounded-3xl border border-line-strong/40 bg-[#0d101d] p-7 text-center text-ink shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-neon/35 bg-violet-neon/10 px-2.5 py-1 text-[11px] font-medium text-violet-neon">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            Zen Spotlight · +{FOCUS_BONUS_XP} XP
          </span>
          <button
            type="button"
            onClick={() => setActiveFocusTask(null)}
            aria-label="Close focus timer"
            className="touch-target inline-flex items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs tracking-wider text-ink-subtle uppercase">Current Quest</p>
        <h2 className="mt-1 text-lg font-semibold text-ink">{task.title}</h2>

        <div className="relative mx-auto my-6 h-40 w-40">
          <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle
              cx="75"
              cy="75"
              r={r}
              fill="none"
              stroke="rgba(148,163,224,0.16)"
              strokeWidth="8"
            />
            <circle
              cx="75"
              cy="75"
              r={r}
              fill="none"
              stroke="url(#zq-focus-ring)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
            <defs>
              <linearGradient id="zq-focus-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl font-bold tracking-tight text-ink tabular-nums">
              {mins}:{secs}
            </span>
            <span className="mt-0.5 text-[11px] text-ink-muted">
              {running ? 'Focusing…' : 'Paused'}
            </span>
          </div>
        </div>

        <div className="mb-5 flex justify-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setDuration(preset.seconds);
                setRemaining(preset.seconds);
                setRunning(false);
              }}
              className={cn(
                'min-h-[38px] rounded-full border px-3 text-xs font-medium transition',
                duration === preset.seconds
                  ? 'border-cyan-neon/60 bg-cyan-neon/15 text-cyan-neon'
                  : 'border-line bg-surface-muted text-ink-muted hover:text-ink',
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setRemaining(duration);
              setRunning(false);
            }}
            aria-label="Reset timer"
            className="touch-target inline-flex items-center justify-center rounded-xl border border-line bg-surface-muted text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-neon to-cyan-neon px-6 text-sm font-semibold text-accent-ink transition hover:brightness-110"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pause' : 'Resume'}
          </button>

          <button
            type="button"
            onClick={() => completeFocusSession(task.id)}
            title={`Claim +${FOCUS_BONUS_XP} XP sprint bonus`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-neon/45 bg-emerald-neon/15 px-3 text-xs font-semibold text-emerald-neon transition hover:bg-emerald-neon/25"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Claim
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Reverse Reconciliation Spotlight:
 * Launched from Arcade Mode, FocusBossTimer intentionally dims surrounding
 * chrome into a calm, distraction-free Zen countdown card tied to a single task.
 */
export function FocusBossTimer() {
  const activeFocusTaskId = useTaskStore((s) => s.activeFocusTaskId);
  const task = useTaskStore((s) => s.tasks.find((t) => t.id === activeFocusTaskId));

  if (!task) return null;
  return <FocusBossSession key={task.id} task={task} />;
}
