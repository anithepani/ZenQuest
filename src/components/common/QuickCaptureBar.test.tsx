import { useRef } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuickCaptureBar } from './QuickCaptureBar';
import { useTaskStore } from '@/store/useTaskStore';

function TestHarness() {
  const ref = useRef<HTMLInputElement | null>(null);
  return <QuickCaptureBar inputRef={ref} />;
}

describe('QuickCaptureBar integration', () => {
  beforeEach(() => {
    localStorage.clear();
    useTaskStore.getState().resetDemoData();
  });

  it('previews natural-language metadata tokens and adds parsed task to store', async () => {
    const user = userEvent.setup();
    render(<TestHarness />);

    const input = screen.getByTestId('quick-add-input');
    await user.type(input, 'Deploy Lab 14 !high #web @today');

    const preview = screen.getByTestId('quick-add-preview');
    expect(preview).toHaveTextContent('High');
    expect(preview).toHaveTextContent('Today');
    expect(preview).toHaveTextContent('web');

    await user.click(screen.getByTestId('quick-add-submit'));

    const added = useTaskStore.getState().tasks[0];
    expect(added.title).toBe('Deploy Lab 14');
    expect(added.priority).toBe('high');
    expect(added.tags).toEqual(['web']);
    expect(added.dueDate).toBeDefined();
    expect(input).toHaveValue('');
  });

  it('does not add empty/whitespace-only tasks', async () => {
    const user = userEvent.setup();
    const initialLength = useTaskStore.getState().tasks.length;
    render(<TestHarness />);

    const input = screen.getByTestId('quick-add-input');
    await user.type(input, '   {Enter}');

    expect(useTaskStore.getState().tasks.length).toBe(initialLength);
  });
});
