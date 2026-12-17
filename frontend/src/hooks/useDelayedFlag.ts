import { useEffect, useState } from 'react';

/** Becomes true once the component has been mounted for `delayMs`. */
export const useDelayedFlag = (delayMs: number): boolean => {
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setElapsed(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  return elapsed;
};
