import { useTaskStore } from '@/store/useTaskStore';

/**
 * Visually hidden polite live region so screen readers announce mode switches,
 * task additions/completions, undo restores, and JSON imports.
 */
export function ModeAnnouncer() {
  const announcement = useTaskStore((s) => s.announcement);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
      data-testid="mode-announcer"
    >
      {announcement}
    </div>
  );
}
