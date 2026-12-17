import { API_URL } from '../config';
import type { Gateway, GatewayResponse } from '../types/payment';
import { getForcedOutcome } from './demoMode';
import { NetworkError, ServerError } from './errors';

const isGatewayResponse = (body: unknown): body is GatewayResponse => {
  if (typeof body !== 'object' || body === null || !('status' in body)) return false;
  if (body.status === 'failed') return 'reason' in body && typeof body.reason === 'string';
  return body.status === 'success' || body.status === 'timeout';
};

export const apiGateway: Gateway = async (payload, signal) => {
  const forced = getForcedOutcome();
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/pay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Lets the demo controls choose the outcome; the API rolls for it otherwise.
        ...(forced ? { 'X-Simulate-Outcome': forced } : {}),
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new NetworkError('Request failed');
  }

  if (!response.ok) throw new ServerError(response.status);

  const body: unknown = await response.json().catch(() => null);
  if (!isGatewayResponse(body)) throw new ServerError(response.status);
  return body;
};

/** Free hosting puts idle servers to sleep; wake ours before the user pays. */
export const warmUpApi = (): void => {
  void fetch(`${API_URL}/api/health`).catch(() => undefined);
};
