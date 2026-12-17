import type { ChangeEvent, RefObject } from 'react';

export function HiddenImportInput({
  inputRef,
  onChange,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept="application/json,.json"
      onChange={onChange}
      className="sr-only"
      aria-label="Import ZenQuest JSON backup"
      tabIndex={-1}
    />
  );
}
