import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';
import { toast, Toaster } from 'sonner';
import { ArcadeErrorBoundary } from '@/components/common/ArcadeErrorBoundary';
import { Header } from '@/components/common/Header';
import { ModeAnnouncer } from '@/components/common/ModeAnnouncer';
import { QuickCaptureBar } from '@/components/common/QuickCaptureBar';
import { ZenTaskList } from '@/components/zen/ZenTaskList';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useModeTransition } from '@/hooks/useModeTransition';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { soundEngine } from '@/store/soundEngine';
import { syncDomMode, useTaskStore } from '@/store/useTaskStore';
import { BADGE_DEFINITIONS } from '@/types/task';
import { cn } from '@/utils/cn';

const ArcadeWorkspace = lazy(() => import('@/components/arcade/ArcadeWorkspace'));
const CommandPalette = lazy(() =>
  import('@/components/common/CommandPalette').then((m) => ({ default: m.CommandPalette })),
);
const TaskDetailSheet = lazy(() =>
  import('@/components/zen/TaskDetailSheet').then((m) => ({ default: m.TaskDetailSheet })),
);

async function fireConfettiBurst(intensity: 'normal' | 'big' = 'normal'): Promise<void> {
  try {
    const confetti = (await import('canvas-confetti')).default;
    confetti({
      particleCount: intensity === 'big' ? 85 : 42,
      spread: intensity === 'big' ? 80 : 60,
      origin: { y: intensity === 'big' ? 0.55 : 0.68 },
      colors: ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24'],
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore optional visual celebration failures
  }
}

function ArcadeLoadingSkeleton() {
  return (
    <div className="mt-5 space-y-4" aria-busy="true" aria-label="Loading Arcade workspace">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl border border-line bg-surface-muted/70"
          />
        ))}
      </div>
      <div className="space-y-2.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-2xl border border-line bg-surface-muted/50"
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const resolvedMode = useTaskStore((s) => s.resolvedMode);
  const recentEvent = useTaskStore((s) => s.recentEvent);
  const clearEvent = useTaskStore((s) => s.clearEvent);
  const soundEnabled = useTaskStore((s) => s.soundEnabled);
  const pendingAutoBloom = useTaskStore((s) => s.pendingAutoBloom);
  const acknowledgeAutoBloom = useTaskStore((s) => s.acknowledgeAutoBloom);
  const setCommandOpen = useTaskStore((s) => s.setCommandOpen);
  const commandOpen = useTaskStore((s) => s.commandOpen);
  const selectedTaskId = useTaskStore((s) => s.selectedTaskId);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const setBadgesOpen = useTaskStore((s) => s.setBadgesOpen);
  const setActiveFocusTask = useTaskStore((s) => s.setActiveFocusTask);

  const quickAddRef = useRef<HTMLInputElement | null>(null);
  const { pinMode } = useModeTransition();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    syncDomMode(resolvedMode);
  }, [resolvedMode]);

  const onOpenCommand = useCallback(() => {
    setCommandOpen(!commandOpen);
  }, [commandOpen, setCommandOpen]);

  const onFocusQuickAdd = useCallback(() => {
    quickAddRef.current?.focus();
  }, []);

  const onCloseOverlays = useCallback(() => {
    setCommandOpen(false);
    setSelectedTaskId(null);
    setBadgesOpen(false);
    setActiveFocusTask(null);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [setCommandOpen, setSelectedTaskId, setBadgesOpen, setActiveFocusTask]);

  useKeyboardShortcuts({ onOpenCommand, onFocusQuickAdd, onCloseOverlays });

  useEffect(() => {
    if (!recentEvent) return;

    if (soundEnabled) {
      if (recentEvent.type === 'level-up') soundEngine.playLevelUp();
      else if (recentEvent.type === 'badge') soundEngine.playBadge();
      else if (recentEvent.type === 'boss-clear') soundEngine.playBossClear();
      else soundEngine.playComplete(recentEvent.comboMultiplier ?? 1);
    }

    if (!reducedMotion && (resolvedMode === 'arcade' || recentEvent.type === 'auto-bloom')) {
      if (
        recentEvent.type === 'level-up' ||
        recentEvent.type === 'boss-clear' ||
        recentEvent.type === 'auto-bloom'
      ) {
        void fireConfettiBurst('big');
      } else if (recentEvent.type === 'task-complete' || recentEvent.type === 'badge') {
        void fireConfettiBurst('normal');
      }
    }

    if (recentEvent.type === 'auto-bloom' && pendingAutoBloom) {
      toast.success(recentEvent.message, {
        duration: 7000,
        action: {
          label: 'Pin Zen',
          onClick: () => pinMode('zen'),
        },
        cancel: {
          label: 'Stay Arcade',
          onClick: () => pinMode('arcade'),
        },
      });
      acknowledgeAutoBloom();
    } else if (recentEvent.type === 'level-up') {
      toast.success(recentEvent.message, { duration: 4000 });
    } else if (recentEvent.type === 'boss-clear') {
      toast.success(recentEvent.message, { duration: 4500 });
    } else if (recentEvent.type === 'badge' && recentEvent.badgeId) {
      const badge = BADGE_DEFINITIONS.find((b) => b.id === recentEvent.badgeId);
      toast.success(`Badge unlocked: ${badge?.name ?? recentEvent.badgeId}`, {
        description: badge?.description,
        duration: 4500,
      });
    } else if (resolvedMode === 'arcade' && recentEvent.type === 'task-complete') {
      toast.success(recentEvent.message, { duration: 2400 });
    }

    clearEvent();
  }, [
    recentEvent,
    soundEnabled,
    reducedMotion,
    pendingAutoBloom,
    resolvedMode,
    pinMode,
    acknowledgeAutoBloom,
    clearEvent,
  ]);

  const handleArcadeError = useCallback(() => {
    toast.error('Arcade module failed to load. Falling back safely to Zen Mode.');
  }, []);

  return (
    <div
      className={cn(
        'min-h-dvh w-full transition-colors duration-200',
        resolvedMode === 'arcade' ? 'arcade-aurora bg-bg text-ink' : 'bg-bg text-ink',
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-accent-ink"
      >
        Skip to tasks
      </a>

      <main
        id="main-content"
        className={cn(
          'mx-auto w-full px-4 pb-16 transition-[max-width] duration-200 sm:px-6',
          resolvedMode === 'arcade' ? 'max-w-4xl' : 'max-w-2xl',
        )}
      >
        {/* Element 1 (Zen & Arcade): Compact Header with Task Count + Mode Switcher */}
        <Header />

        {/* Element 2 (Zen & Arcade): Single-line Smart Quick-Add Bar */}
        <QuickCaptureBar inputRef={quickAddRef} />

        {/* Element 3: Minimal Zen List OR Lazy-Loaded Resilient Arcade Workspace */}
        {resolvedMode === 'zen' ? (
          <ZenTaskList />
        ) : (
          <ArcadeErrorBoundary fallback={<ZenTaskList />} onError={handleArcadeError}>
            <Suspense fallback={<ArcadeLoadingSkeleton />}>
              <ArcadeWorkspace />
            </Suspense>
          </ArcadeErrorBoundary>
        )}
      </main>

      {/* Lazy-loaded progressive-disclosure overlays */}
      {commandOpen && (
        <Suspense fallback={null}>
          <CommandPalette />
        </Suspense>
      )}
      {selectedTaskId && (
        <Suspense fallback={null}>
          <TaskDetailSheet />
        </Suspense>
      )}
      <ModeAnnouncer />
      <Toaster
        position="bottom-center"
        theme={resolvedMode === 'arcade' ? 'dark' : 'light'}
        richColors
      />
    </div>
  );
}
