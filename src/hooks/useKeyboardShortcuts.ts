import { useEffect } from 'react';

interface ShortcutOptions {
  onOpenCommand: () => void;
  onFocusQuickAdd: () => void;
  onCloseOverlays: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return false;
}

export function useKeyboardShortcuts({
  onOpenCommand,
  onFocusQuickAdd,
  onCloseOverlays,
}: ShortcutOptions): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd+K / Ctrl+K always toggles Command Palette
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenCommand();
        return;
      }

      if (event.key === 'Escape') {
        onCloseOverlays();
        return;
      }

      if (isEditableTarget(event.target) || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 'n') {
        event.preventDefault();
        onFocusQuickAdd();
      } else if (key === '/') {
        event.preventDefault();
        onOpenCommand();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenCommand, onFocusQuickAdd, onCloseOverlays]);
}
