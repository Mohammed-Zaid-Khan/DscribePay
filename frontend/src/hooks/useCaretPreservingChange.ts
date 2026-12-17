import { useLayoutEffect, useRef, type ChangeEvent } from 'react';

/**
 * Re-formatting a controlled input moves the caret to the end. This puts it back
 * after the same number of digits, so editing in the middle of a number works.
 */
export const useCaretPreservingChange = (value: string, onValue: (raw: string) => void) => {
  const pending = useRef<{ input: HTMLInputElement; digitsBefore: number } | null>(null);

  useLayoutEffect(() => {
    if (!pending.current) return;
    const { input, digitsBefore } = pending.current;
    pending.current = null;

    let position = 0;
    let seen = 0;
    while (position < value.length && seen < digitsBefore) {
      if (/\d/.test(value[position])) seen += 1;
      position += 1;
    }
    input.setSelectionRange(position, position);
  }, [value]);

  return (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const caret = input.selectionStart ?? input.value.length;
    // Typing at the end needs no correction.
    if (caret < input.value.length) {
      const digitsBefore = input.value.slice(0, caret).replace(/\D/g, '').length;
      pending.current = { input, digitsBefore };
    }
    onValue(input.value);
  };
};
