import type { GatewayResponse } from './payment.types';

const PROCESSING_DELAY_MS = 2000;
const TIMEOUT_DELAY_MS = 8000;
const FAILURE_REASONS = ['Insufficient funds', 'Card declined by bank', 'Transaction limit exceeded'];

export interface Outcome {
  response: GatewayResponse;
  delayMs: number;
}

export const SIMULATED_OUTCOMES = ['success', 'failed', 'timeout'] as const;
export type SimulatedOutcome = (typeof SIMULATED_OUTCOMES)[number];

/** A roll inside each outcome's band below. */
const FORCED_ROLLS: Record<SimulatedOutcome, number> = { success: 0.1, failed: 0.7, timeout: 0.95 };

export const isSimulatedOutcome = (value: unknown): value is SimulatedOutcome =>
  SIMULATED_OUTCOMES.includes(value as SimulatedOutcome);

/** 60% success, 25% failure, 15% no answer within the client's 6 second limit. */
export const pickOutcome = (
  random: () => number = Math.random,
  pickReason: () => number = Math.random,
): Outcome => {
  const roll = random();
  if (roll < 0.6) return { response: { status: 'success' }, delayMs: PROCESSING_DELAY_MS };
  if (roll < 0.85) {
    const reason = FAILURE_REASONS[Math.floor(pickReason() * FAILURE_REASONS.length)];
    return { response: { status: 'failed', reason }, delayMs: PROCESSING_DELAY_MS };
  }
  return { response: { status: 'timeout' }, delayMs: TIMEOUT_DELAY_MS };
};

/** The outcome a demo asked for, with the same timings as a random one. */
export const pickForcedOutcome = (outcome: SimulatedOutcome): Outcome =>
  pickOutcome(() => FORCED_ROLLS[outcome]);
