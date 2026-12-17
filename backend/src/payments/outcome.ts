import type { GatewayResponse } from './payment.types';

const PROCESSING_DELAY_MS = 2000;
const TIMEOUT_DELAY_MS = 8000;
const FAILURE_REASONS = ['Insufficient funds', 'Card declined by bank', 'Transaction limit exceeded'];

export interface Outcome {
  response: GatewayResponse;
  delayMs: number;
}

/** 60% success, 25% failure, 15% no answer within the client's 6 second limit. */
export const pickOutcome = (random: () => number = Math.random): Outcome => {
  const roll = random();
  if (roll < 0.6) return { response: { status: 'success' }, delayMs: PROCESSING_DELAY_MS };
  if (roll < 0.85) {
    const reason = FAILURE_REASONS[Math.floor(random() * FAILURE_REASONS.length)];
    return { response: { status: 'failed', reason }, delayMs: PROCESSING_DELAY_MS };
  }
  return { response: { status: 'timeout' }, delayMs: TIMEOUT_DELAY_MS };
};
