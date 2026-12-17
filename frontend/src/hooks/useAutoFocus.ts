import { useEffect, useRef } from 'react';

/**
 * Focuses the referenced element when the component mounts, if enabled, and scrolls
 * it into view when it is hidden under the sticky header or below the screen. On a
 * phone this brings the processing and result screens up after tapping Pay.
 */
export const useAutoFocus = <T extends HTMLElement>(enabled = true) => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;
    element.focus({ preventScroll: true });
    const header = document.querySelector('.app-header')?.getBoundingClientRect().bottom ?? 0;
    const { top, bottom } = element.getBoundingClientRect();
    if (top < header || bottom > window.innerHeight) element.scrollIntoView({ block: 'start' });
  }, [enabled]);

  return ref;
};
