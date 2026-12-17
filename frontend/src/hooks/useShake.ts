import { useCallback, useRef } from 'react';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A short horizontal shake to signal "that did not work"; skipped for reduced motion. */
export const useShake = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);

  const shake = useCallback(() => {
    if (!ref.current || prefersReducedMotion()) return;
    ref.current.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-8px)' },
        { transform: 'translateX(7px)' },
        { transform: 'translateX(-5px)' },
        { transform: 'translateX(3px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 420, easing: 'ease-out' },
    );
  }, []);

  return [ref, shake] as const;
};
