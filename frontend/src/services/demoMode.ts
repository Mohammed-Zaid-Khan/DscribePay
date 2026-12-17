import type { DemoOutcome } from '../types/ui';

/**
 * Rolls that land in each outcome's band of the mock gateway
 * (success < 0.6 ≤ failed < 0.85 ≤ timeout).
 */
const FORCED_ROLLS: Record<Exclude<DemoOutcome, 'random'>, number> = {
  success: 0.1,
  failed: 0.7,
  timeout: 0.95,
};

let forced: DemoOutcome = 'random';

export const setDemoOutcome = (outcome: DemoOutcome): void => {
  forced = outcome;
};

/** The outcome a demo asked for, or undefined when it should be random. */
export const getForcedOutcome = (): Exclude<DemoOutcome, 'random'> | undefined =>
  forced === 'random' ? undefined : forced;

/** The mock gateway's roll: real randomness unless a demo forces an outcome. */
export const demoRandom = (): number => (forced === 'random' ? Math.random() : FORCED_ROLLS[forced]);
