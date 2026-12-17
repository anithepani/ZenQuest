import * as Dialog from '@radix-ui/react-dialog';
import { CheckCheck, Feather, Flame, Sparkles, Swords, Timer, Trophy, X, Zap } from 'lucide-react';
import { useTaskStore } from '@/store/useTaskStore';
import { BADGE_DEFINITIONS, type BadgeDefinition } from '@/types/task';
import { cn } from '@/utils/cn';

const ICONS = {
  sparkles: Sparkles,
  flame: Flame,
  timer: Timer,
  feather: Feather,
  'check-check': CheckCheck,
  zap: Zap,
  trophy: Trophy,
  swords: Swords,
};

const ACCENTS: Record<BadgeDefinition['accent'], string> = {
  cyan: 'border-cyan-neon/45 bg-cyan-neon/12 text-cyan-neon',
  violet: 'border-violet-neon/45 bg-violet-neon/12 text-violet-neon',
  emerald: 'border-emerald-neon/45 bg-emerald-neon/12 text-emerald-neon',
  amber: 'border-amber-neon/45 bg-amber-neon/12 text-amber-neon',
  rose: 'border-rose-neon/45 bg-rose-neon/12 text-rose-neon',
};

export function BadgesModal() {
  const badgesOpen = useTaskStore((s) => s.badgesOpen);
  const setBadgesOpen = useTaskStore((s) => s.setBadgesOpen);
  const unlockedBadges = useTaskStore((s) => s.unlockedBadges);

  return (
    <Dialog.Root open={badgesOpen} onOpenChange={setBadgesOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]" />
        <Dialog.Content className="zq-dialog-in fixed top-1/2 left-1/2 z-50 max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-line-strong/60 bg-[#0e1120] p-5 text-ink shadow-2xl sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <Dialog.Title className="flex items-center gap-2 text-lg font-semibold text-ink">
                <Trophy className="h-5 w-5 text-amber-neon" aria-hidden="true" />
                Achievement Badges
              </Dialog.Title>
              <Dialog.Description className="text-xs text-ink-muted">
                {unlockedBadges.length} of {BADGE_DEFINITIONS.length} unlocked across Zen &amp; Arcade
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close achievements"
              className="touch-target inline-flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {BADGE_DEFINITIONS.map((badge) => {
              const unlocked = unlockedBadges.includes(badge.id);
              const Icon = ICONS[badge.icon];
              return (
                <div
                  key={badge.id}
                  className={cn(
                    'flex items-start gap-3 rounded-xl border p-3.5 transition',
                    unlocked
                      ? 'border-line-strong/70 bg-surface shadow-[0_0_20px_rgba(34,211,238,0.08)]'
                      : 'border-line/60 bg-surface-muted/35 opacity-60',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                      unlocked ? ACCENTS[badge.accent] : 'border-line bg-surface-muted text-ink-subtle',
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{badge.name}</p>
                      {unlocked && (
                        <span className="rounded-full bg-emerald-neon/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-neon">
                          Unlocked
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-muted">{badge.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
