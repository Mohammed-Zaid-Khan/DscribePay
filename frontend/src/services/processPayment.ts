import { REQUEST_TIMEOUT_MS } from '../config';
import type { AttemptResult, Gateway, PaymentPayload } from '../types/payment';
import { getErrorMessage, TIMEOUT_MESSAGE } from '../utils/errorMessages';

/**
 * Runs one payment attempt with a hard client-side timeout.
 * Never throws: every outcome becomes a result with a readable message.
 */
export const processPayment = async (
  payload: PaymentPayload,
  gateway: Gateway,
): Promise<AttemptResult> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await gateway(payload, controller.signal);
    if (response.status === 'success') return { status: 'success' };
    if (response.status === 'failed') return { status: 'failed', message: response.reason };
    return { status: 'timeout', message: TIMEOUT_MESSAGE };
  } catch (error) {
    if (controller.signal.aborted) return { status: 'timeout', message: TIMEOUT_MESSAGE };
    return { status: 'failed', message: getErrorMessage(error) };
  } finally {
    clearTimeout(timer);
  }
};
