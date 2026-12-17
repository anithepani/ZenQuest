import { useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { soundEngine } from '@/store/soundEngine';
import { useTaskStore } from '@/store/useTaskStore';
import type { ModePreference, ResolvedMode } from '@/types/task';

interface OriginPoint {
  x: number;
  y: number;
}

interface ViewTransitionLike {
  ready: Promise<void>;
}

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

/**
 * Triggers a radial circular clip-path morph via the native CSS View Transitions API
 * expanding from the toggle button coordinates, with graceful fallback and full
 * prefers-reduced-motion protection.
 */
export function useModeTransition() {
  const prefersReducedMotion = useReducedMotion();

  const runRadialTransition = useCallback(
    (mutateState: () => void, nextVisualMode: ResolvedMode, origin?: OriginPoint) => {
      const soundEnabled = useTaskStore.getState().soundEnabled;
      const prevVisualMode = useTaskStore.getState().resolvedMode;
      const visualChanged = prevVisualMode !== nextVisualMode;

      if (soundEnabled && visualChanged) {
        soundEngine.playModeMorph(nextVisualMode);
      }

      const doc = typeof document !== 'undefined' ? (document as DocumentWithVT) : null;
      const supportsVT = Boolean(doc && typeof doc.startViewTransition === 'function');

      if (!supportsVT || !doc || prefersReducedMotion || !visualChanged) {
        mutateState();
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 32;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      try {
        const transition = doc.startViewTransition!(() => {
          flushSync(() => {
            mutateState();
          });
        });

        void transition.ready
          .then(() => {
            if (typeof document.documentElement.animate !== 'function') return;
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 460,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              },
            );
          })
          .catch(() => {
            // Animation interrupted or unsupported; state mutation already succeeded
          });
      } catch {
        mutateState();
      }
    },
    [prefersReducedMotion],
  );

  const switchMode = useCallback(
    (pref: ModePreference, origin?: OriginPoint) => {
      const nextVisual: ResolvedMode = pref === 'arcade' ? 'arcade' : 'zen';
      runRadialTransition(() => {
        useTaskStore.getState().setModePreference(pref);
      }, nextVisual, origin);
    },
    [runRadialTransition],
  );

  const pinMode = useCallback(
    (mode: ResolvedMode, origin?: OriginPoint) => {
      runRadialTransition(() => {
        useTaskStore.getState().pinMode(mode);
      }, mode, origin);
    },
    [runRadialTransition],
  );

  return { switchMode, pinMode, runRadialTransition };
}
