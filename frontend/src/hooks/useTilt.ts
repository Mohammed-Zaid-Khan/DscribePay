import { useCallback, useRef, type PointerEvent } from 'react';

/**
 * Tilts an element toward the pointer, through the --tilt-x / --tilt-y CSS variables.
 * Purely decorative: CSS ignores the variables when reduced motion is preferred.
 */
export const useTilt = <T extends HTMLElement>(maxDegrees = 10) => {
  const ref = useRef<T>(null);

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const target = ref.current;
      if (!target) return;
      const box = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      target.style.setProperty('--tilt-x', `${(-y * maxDegrees).toFixed(2)}deg`);
      target.style.setProperty('--tilt-y', `${(x * maxDegrees).toFixed(2)}deg`);
    },
    [maxDegrees],
  );

  const onPointerLeave = useCallback(() => {
    ref.current?.style.setProperty('--tilt-x', '0deg');
    ref.current?.style.setProperty('--tilt-y', '0deg');
  }, []);

  return { ref, onPointerMove, onPointerLeave };
};
