import { addDaysIso, getTodayIso, type Task } from '@/types/task';

export function createSeedTasks(now: Date = new Date()): Task[] {
  const today = getTodayIso(now);
  const tomorrow = addDaysIso(now, 1);
  const inTwoDays = addDaysIso(now, 2);
  const isoNow = now.toISOString();

  return [
    {
      id: 'seed-1',
      title: 'Sketch Zen vs. Arcade wireframes',
      notes: 'Compare resting clutter and progressive disclosure across 375px and 1440px.',
      completed: false,
      priority: 'high',
      tags: ['design', 'lab14'],
      dueDate: today,
      subtasks: [
        { id: 'st-1', title: 'Zen light-mode resting layout', completed: true },
        { id: 'st-2', title: 'Arcade dark-mode HUD & quest board', completed: false },
      ],
      createdAt: isoNow,
      order: 0,
    },
    {
      id: 'seed-2',
      title: 'Audit mobile contrast & 44px tap targets',
      notes: 'Verify WCAG AA contrast in both Zen Light and Arcade OKLCH Dark themes.',
      completed: false,
      priority: 'high',
      tags: ['a11y', 'qa'],
      dueDate: today,
      subtasks: [
        { id: 'st-3', title: 'Check keyboard focus rings', completed: false },
        { id: 'st-4', title: 'Test prefers-reduced-motion guard', completed: false },
      ],
      createdAt: isoNow,
      order: 1,
    },
    {
      id: 'seed-3',
      title: 'Benchmark Lighthouse mobile bundle',
      notes: 'Run production preview build in Incognito and record LCP, INP, and CLS.',
      completed: false,
      priority: 'medium',
      tags: ['perf', 'cs344'],
      dueDate: tomorrow,
      subtasks: [],
      createdAt: isoNow,
      order: 2,
    },
    {
      id: 'seed-4',
      title: 'Try Cmd+K command palette shortcuts',
      notes: 'Press N for quick-add, / or Cmd+K for actions, and Esc to close dialogs.',
      completed: false,
      priority: 'low',
      tags: ['tips'],
      dueDate: tomorrow,
      subtasks: [],
      createdAt: isoNow,
      order: 3,
    },
    {
      id: 'seed-5',
      title: 'Prepare group contribution matrix',
      notes: 'Map each member to owned modules, PR branches, and verified commit SHAs.',
      completed: false,
      priority: 'medium',
      tags: ['docs', 'team'],
      dueDate: inTwoDays,
      subtasks: [
        { id: 'st-5', title: 'Export Architecture diagram', completed: false },
      ],
      createdAt: isoNow,
      order: 4,
    },
    {
      id: 'seed-6',
      title: 'Initialize Vite + Tailwind v4 dual-build',
      notes: 'Split PWA build for deployment plus standalone single-file preview for LMS grading.',
      completed: true,
      priority: 'medium',
      tags: ['core'],
      dueDate: today,
      subtasks: [],
      createdAt: isoNow,
      completedAt: isoNow,
      order: 5,
    },
  ];
}

export function createSeedWeeklyCompletions(now: Date = new Date()): Record<string, number> {
  return {
    [addDaysIso(now, -6)]: 2,
    [addDaysIso(now, -5)]: 3,
    [addDaysIso(now, -4)]: 1,
    [addDaysIso(now, -3)]: 4,
    [addDaysIso(now, -2)]: 3,
    [addDaysIso(now, -1)]: 2,
    [getTodayIso(now)]: 1,
  };
}
