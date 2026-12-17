import NumberFlow from '@number-flow/react';
import { Flame, Trophy, Volume2, VolumeX } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';
import { addDaysIso, BADGE_DEFINITIONS, getTodayIso, getXpProgress } from '@/types/task';
import { cn } from '@/utils/cn';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function GamificationHUD() {
  const xp = useTaskStore((s) => s.xp);
  const streak = useTaskStore((s) => s.streak);
  const dailyCompleted = useTaskStore((s) => s.dailyCompleted);
  const dailyGoal = useTaskStore((s) => s.dailyGoal);
  const dailyDate = useTaskStore((s) => s.dailyDate);
  const weeklyCompletions = useTaskStore((s) => s.weeklyCompletions);
  const unlockedBadges = useTaskStore((s) => s.unlockedBadges);
  const soundEnabled = useTaskStore((s) => s.soundEnabled);
  const toggleSound = useTaskStore((s) => s.toggleSound);
  const setBadgesOpen = useTaskStore((s) => s.setBadgesOpen);

  const xpInfo = getXpProgress(xp);
  const today = getTodayIso();
  const todayCount = dailyDate === today ? dailyCompleted : 0;
  const goalPct = Math.min(100, Math.round((todayCount / Math.max(1, dailyGoal)) * 100));

  // SVG daily ring metrics
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (goalPct / 100) * circumference;

  // Last 7 days bar data (hand-rolled CSS bars — zero chart library bloat)
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    const iso = addDaysIso(now, -(6 - i));
    return {
      iso,
      label: DAY_LABELS[dt.getDay()],
      count: weeklyCompletions[iso] ?? 0,
      isToday: iso === today,
    };
  });
  const maxCount = Math.max(4, ...days.map((d) => d.count));

  return (
    <section
      aria-label="Gamification progress dashboard"
      data-testid="arcade-hud"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      {/* Card 1: Level & XP Bar */}
      <div className="arcade-card arcade-card-glow col-span-2 flex flex-col justify-between p-4 lg:col-span-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold tracking-wider text-cyan-neon uppercase">
            Level <NumberFlow value={xpInfo.level} />
          </span>
          <span className="rounded-full border border-cyan-neon/35 bg-cyan-neon/10 px-2 py-0.5 text-[11px] font-medium text-cyan-neon tabular-nums">
            <NumberFlow value={xp} /> XP
          </span>
        </div>

        <div className="mt-3">
          <div className="mb-1.5 flex items-baseline justify-between text-xs text-ink-muted tabular-nums">
            <span>Progress</span>
            <span>
              {xpInfo.currentLevelXp} / {xpInfo.nextLevelXp}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Experience points to next level"
            aria-valuenow={xpInfo.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 overflow-hidden rounded-full bg-surface-muted"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-neon via-violet-neon to-emerald-neon transition-all duration-300"
              style={{ width: `${xpInfo.percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card 2: Daily Quest Ring */}
      <div className="arcade-card flex items-center gap-3 p-4">
        <div className="relative h-14 w-14 shrink-0">
          <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke="rgba(148,163,224,0.18)"
              strokeWidth="5"
            />
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke="url(#zq-daily-grad)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-300"
            />
            <defs>
              <linearGradient id="zq-daily-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-ink tabular-nums">
            {goalPct}%
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wider text-emerald-neon uppercase">
            Daily Quest
          </p>
          <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums">
            <NumberFlow value={todayCount} /> / {dailyGoal}
          </p>
          <p className="truncate text-[11px] text-ink-muted">
            {todayCount >= dailyGoal ? 'Goal cleared!' : 'tasks today'}
          </p>
        </div>
      </div>

      {/* Card 3: Streak, Badges & Sound Toggle */}
      <div className="arcade-card flex flex-col justify-between p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="flex items-center gap-1 text-[11px] font-semibold tracking-wider text-amber-neon uppercase">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              Streak
            </p>
            <p className="mt-0.5 text-xl font-bold text-ink tabular-nums">
              <NumberFlow value={streak} />
              <span className="ml-1 text-xs font-normal text-ink-muted">
                {streak === 1 ? 'day' : 'days'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-pressed={soundEnabled}
            data-testid="sound-toggle-btn"
            className={cn(
              'touch-target inline-flex items-center justify-center rounded-xl border transition',
              soundEnabled
                ? 'border-emerald-neon/45 bg-emerald-neon/15 text-emerald-neon'
                : 'border-line bg-surface-muted text-ink-muted hover:text-ink',
            )}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setBadgesOpen(true)}
          data-testid="open-badges-btn"
          className="mt-2 inline-flex min-h-[34px] w-full items-center justify-between rounded-lg border border-amber-neon/30 bg-amber-neon/10 px-2.5 text-xs font-medium text-amber-neon transition hover:bg-amber-neon/20"
        >
          <span className="inline-flex items-center gap-1.5">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            Badges
          </span>
          <span className="tabular-nums">
            {unlockedBadges.length}/{BADGE_DEFINITIONS.length}
          </span>
        </button>
      </div>

      {/* Card 4: Weekly Momentum Bars (pure CSS, zero chart bloat) */}
      <div className="arcade-card col-span-2 flex flex-col justify-between p-4 lg:col-span-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-violet-neon uppercase">
            7-Day Pulse
          </span>
          <span className="text-[11px] text-ink-muted tabular-nums">
            {days.reduce((sum, d) => sum + d.count, 0)} done
          </span>
        </div>

        <div className="mt-3 flex h-12 items-end justify-between gap-1.5" aria-label="Weekly task completions">
          {days.map((day) => {
            const pct = Math.max(10, Math.round((day.count / maxCount) * 100));
            return (
              <div
                key={day.iso}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                title={`${day.label}: ${day.count} completed`}
              >
                <div
                  className={cn(
                    'w-full rounded-t-md transition-all duration-300',
                    day.isToday
                      ? 'bg-gradient-to-t from-violet-neon to-cyan-neon shadow-[0_0_10px_rgba(34,211,238,0.45)]'
                      : day.count > 0
                        ? 'bg-violet-neon/50'
                        : 'bg-surface-muted',
                  )}
                  style={{ height: `${pct}%` }}
                />
                <span
                  className={cn(
                    'text-[10px] leading-none',
                    day.isToday ? 'font-semibold text-cyan-neon' : 'text-ink-subtle',
                  )}
                >
                  {day.label[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
