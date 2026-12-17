import { useEffect, useState } from 'react';

/**
 * Milliseconds since `sinceIso`, updated every `stepMs`. Counting from a stored
 * timestamp keeps it right when the screen is left and opened again.
 */
export const useElapsed = (sinceIso: string, stepMs = 100): number => {
  const since = new Date(sinceIso).getTime();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), stepMs);
    return () => clearInterval(timer);
  }, [stepMs]);

  return Math.max(0, now - since);
};

/** The current time, refreshed every `stepMs`, so relative times stay correct. */
export const useNow = (stepMs = 30_000): number => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), stepMs);
    return () => clearInterval(timer);
  }, [stepMs]);

  return now;
};
