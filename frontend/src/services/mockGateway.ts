import type { Gateway, GatewayResponse } from '../types/payment';

const PROCESSING_DELAY_MS = 2000;
const TIMEOUT_DELAY_MS = 8000;

const FAILURE_REASONS = ['Insufficient funds', 'Card declined by bank', 'Transaction limit exceeded'];

const pickOutcome = (random: () => number): { response: GatewayResponse; delayMs: number } => {
  const roll = random();
  if (roll < 0.6) return { response: { status: 'success' }, delayMs: PROCESSING_DELAY_MS };
  if (roll < 0.85) {
    const reason = FAILURE_REASONS[Math.floor(random() * FAILURE_REASONS.length)];
    return { response: { status: 'failed', reason }, delayMs: PROCESSING_DELAY_MS };
  }
  return { response: { status: 'timeout' }, delayMs: TIMEOUT_DELAY_MS };
};

export const createMockGateway =
  (random: () => number = Math.random): Gateway =>
  (_payload, signal) =>
    new Promise((resolve, reject) => {
      const abortError = () => new DOMException('Aborted', 'AbortError');
      if (signal.aborted) {
        reject(abortError());
        return;
      }
      const { response, delayMs } = pickOutcome(random);
      const onAbort = () => {
        clearTimeout(timer);
        reject(abortError());
      };
      const timer = setTimeout(() => {
        signal.removeEventListener('abort', onAbort);
        resolve(response);
      }, delayMs);
      signal.addEventListener('abort', onAbort, { once: true });
    });

export const mockGateway = createMockGateway();
