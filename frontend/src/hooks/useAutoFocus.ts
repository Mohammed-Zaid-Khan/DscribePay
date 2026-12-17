import { useEffect, useRef } from 'react';

/** Focuses the referenced element when the component mounts, if enabled. */
export const useAutoFocus = <T extends HTMLElement>(enabled = true) => {
  const ref = useRef<T>(null);

  useEffect(() => {
    if (enabled) ref.current?.focus();
  }, [enabled]);

  return ref;
};
