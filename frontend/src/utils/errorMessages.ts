import { NetworkError, ServerError } from '../services/errors';

export const TIMEOUT_MESSAGE =
  'The bank did not respond in time. Retrying is safe: you will not be charged twice.';

export const INTERRUPTED_MESSAGE =
  'The page was closed or refreshed before we received a result.';

/** Turns any thrown value into a friendly sentence; raw errors never reach the UI. */
export const getErrorMessage = (error: unknown): string => {
  if (error instanceof NetworkError) {
    return 'We could not reach the payment server. Check your internet connection and try again.';
  }
  if (error instanceof ServerError) {
    if (error.httpStatus === 409) {
      return 'This payment is already being processed. Wait a few seconds, then retry.';
    }
    return 'The payment server had a problem. Please try again shortly.';
  }
  return 'Something went wrong. Please try again.';
};
