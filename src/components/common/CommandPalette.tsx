import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import {
  Download,
  Feather,
  Filter,
  Keyboard,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { HiddenImportInput } from '@/components/common/DataExportImport';
import { downloadBackupJson, useJsonImport } from '@/utils/backup';
import { useModeTransition } from '@/hooks/useModeTransition';
import { useTaskStore } from '@/store/useTaskStore';
import type { TaskFilter } from '@/types/task';
import { cn } from '@/utils/cn';

const FILTERS: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All tasks' },
  { value: 'active', label: 'Active only' },
  { value: 'boss', label: 'High priority / Boss tasks' },
  { value: 'completed', label: 'Completed' },
];

export function CommandPalette() {
  const commandOpen = useTaskStore((s) => s.commandOpen);
  const setCommandOpen = useTaskStore((s) => s.setCommandOpen);
  const resolvedMode = useTaskStore((s) => s.resolvedMode);
  const filter = useTaskStore((s) => s.filter);
  const setFilter = useTaskStore((s) => s.setFilter);
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);
  const soundEnabled = useTaskStore((s) => s.soundEnabled);
  const toggleSound = useTaskStore((s) => s.toggleSound);
  const clearCompleted = useTaskStore((s) => s.clearCompleted);
  const resetDemoData = useTaskStore((s) => s.resetDemoData);
  const setBadgesOpen = useTaskStore((s) => s.setBadgesOpen);

  const { switchMode } = useModeTransition();
  const { fileInputRef, openPicker, handleFileChange } = useJsonImport();

  const closeAndRun = (fn: () => void) => {
    setCommandOpen(false);
    fn();
  };

  return (
    <>
      <HiddenImportInput inputRef={fileInputRef} onChange={handleFileChange} />
      <Dialog.Root open={commandOpen} onOpenChange={setCommandOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]" />
          <Dialog.Content
            className={cn(
              'zq-dialog-in fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border shadow-2xl',
              resolvedMode === 'arcade'
                ? 'border-line-strong/60 bg-[#101322] text-ink'
                : 'border-line bg-surface text-ink',
            )}
          >
            <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
            <Dialog.Description className="sr-only">
              Search tasks, switch modes, filter views, import or export JSON backups, and view
              keyboard shortcuts.
            </Dialog.Description>
            <Command label="ZenQuest Command Menu" className="flex flex-col">
              <div className="flex items-center border-b border-line px-3">
                <Search className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                <Command.Input
                  placeholder="Type a command or search..."
                  className="h-12 w-full bg-transparent px-3 text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
                />
                <kbd className="rounded border border-line bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                  Esc
                </kbd>
              </div>

              <Command.List className="max-h-[360px] overflow-y-auto p-2 text-sm">
                <Command.Empty className="py-6 text-center text-xs text-ink-muted">
                  No matching commands found.
                </Command.Empty>

                <Command.Group
                  heading="Workspace Mode"
                  className="px-2 pt-1 pb-2 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase"
                >
                  <Command.Item
                    value="mode zen light minimalist"
                    onSelect={() => closeAndRun(() => switchMode('zen'))}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <Feather className="h-4 w-4 text-ink-muted" />
                    Switch to Zen Mode (Light Minimalist)
                  </Command.Item>
                  <Command.Item
                    value="mode auto adaptive energy bloom"
                    onSelect={() => closeAndRun(() => switchMode('auto'))}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <Sparkles className="h-4 w-4 text-violet-neon" />
                    Enable Auto Mode (Zen → Arcade after 3 tasks)
                  </Command.Item>
                  <Command.Item
                    value="mode arcade dark gamified"
                    onSelect={() => closeAndRun(() => switchMode('arcade'))}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <Zap className="h-4 w-4 text-cyan-neon" />
                    Switch to Arcade Mode (Dark Gamified)
                  </Command.Item>
                </Command.Group>

                <Command.Group
                  heading="Filter & Search"
                  className="px-2 pt-1 pb-2 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase"
                >
                  {FILTERS.map((item) => (
                    <Command.Item
                      key={item.value}
                      value={`filter ${item.label}`}
                      onSelect={() => closeAndRun(() => setFilter(item.value))}
                      className="flex cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                    >
                      <span className="flex items-center gap-2.5">
                        <Filter className="h-4 w-4 text-ink-muted" />
                        {item.label}
                      </span>
                      {filter === item.value && (
                        <span className="text-[11px] font-medium text-cyan-neon">Active</span>
                      )}
                    </Command.Item>
                  ))}
                  {searchQuery && (
                    <Command.Item
                      value="clear search query"
                      onSelect={() => closeAndRun(() => setSearchQuery(''))}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                    >
                      <Search className="h-4 w-4 text-ink-muted" />
                      Clear search filter (&quot;{searchQuery}&quot;)
                    </Command.Item>
                  )}
                </Command.Group>

                <Command.Group
                  heading="Actions & Data"
                  className="px-2 pt-1 pb-2 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase"
                >
                  <Command.Item
                    value="search tasks input"
                    onSelect={() => {
                      const val = window.prompt('Search tasks by title, note, or tag:', searchQuery);
                      if (val !== null) setSearchQuery(val);
                      setCommandOpen(false);
                    }}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <Search className="h-4 w-4 text-ink-muted" />
                    Search tasks…
                  </Command.Item>
                  <Command.Item
                    value="badges achievements trophies"
                    onSelect={() =>
                      closeAndRun(() => {
                        switchMode('arcade');
                        setBadgesOpen(true);
                      })
                    }
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <Trophy className="h-4 w-4 text-amber-neon" />
                    View Achievement Badges
                  </Command.Item>
                  <Command.Item
                    value="sound effects audio mute toggle"
                    onSelect={() => closeAndRun(toggleSound)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-4 w-4 text-emerald-neon" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-ink-muted" />
                    )}
                    {soundEnabled ? 'Mute sound effects' : 'Enable sound effects (Web Audio)'}
                  </Command.Item>
                  <Command.Item
                    value="export json backup download"
                    onSelect={() => closeAndRun(downloadBackupJson)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <Download className="h-4 w-4 text-ink-muted" />
                    Export backup as JSON
                  </Command.Item>
                  <Command.Item
                    value="import json backup restore upload"
                    onSelect={() => closeAndRun(openPicker)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <Upload className="h-4 w-4 text-ink-muted" />
                    Import backup from JSON
                  </Command.Item>
                  <Command.Item
                    value="clear completed tasks"
                    onSelect={() =>
                      closeAndRun(() => {
                        const count = clearCompleted();
                        toast.info(
                          count > 0
                            ? `Cleared ${count} completed ${count === 1 ? 'task' : 'tasks'}`
                            : 'No completed tasks to clear',
                        );
                      })
                    }
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <Trash2 className="h-4 w-4 text-ink-muted" />
                    Clear completed tasks
                  </Command.Item>
                  <Command.Item
                    value="reset demo data seed"
                    onSelect={() =>
                      closeAndRun(() => {
                        resetDemoData();
                        toast.success('Demo data restored');
                      })
                    }
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink aria-selected:bg-surface-hover"
                  >
                    <RotateCcw className="h-4 w-4 text-ink-muted" />
                    Reset demo data
                  </Command.Item>
                </Command.Group>

                <Command.Separator className="my-1 h-px bg-line" />

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-3 py-2 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1 font-medium text-ink">
                    <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                    Shortcuts:
                  </span>
                  <span>
                    <kbd className="rounded border border-line bg-surface-muted px-1 font-mono">N</kbd>{' '}
                    New task
                  </span>
                  <span>
                    <kbd className="rounded border border-line bg-surface-muted px-1 font-mono">
                      ⌘K
                    </kbd>{' '}
                    /{' '}
                    <kbd className="rounded border border-line bg-surface-muted px-1 font-mono">/</kbd>{' '}
                    Commands
                  </span>
                  <span>
                    <kbd className="rounded border border-line bg-surface-muted px-1 font-mono">
                      Esc
                    </kbd>{' '}
                    Close
                  </span>
                </div>
              </Command.List>
            </Command>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
