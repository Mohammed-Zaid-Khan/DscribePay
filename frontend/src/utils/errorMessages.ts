import { NetworkError, ServerError } from '../services/errors';

export const TIMEOUT_MESSAGE =
  'The bank did not respond in time. Retrying is safe: you will not be charged twice.';

export const INTERRUPTED_MESSAGE =
  'The page was closed or refreshed before we received a result.';

const TIPS: [RegExp, string][] = [
  [/insufficient/i, 'Try a smaller amount or a different card.'],
  [/limit/i, 'Your bank may allow it later today, or try a different card.'],
  [/declined/i, 'Check the card details, or contact your bank to approve the payment.'],
  [/internet|reach/i, 'Check your connection, then retry.'],
  [/did not respond/i, 'Your bank may be busy. Wait a few seconds, then retry.'],
  [/closed or refreshed/i, 'Start a new payment to try again.'],
];

/** A next step to suggest after a failed attempt. */
export const getRecoveryTip = (reason: string | undefined, canRetry: boolean): string => {
  const tip = TIPS.find(([pattern]) => reason && pattern.test(reason))?.[1];
  if (tip) return tip;
  return canRetry ? 'Retrying is safe: the same transaction ID is reused.' : 'Try a different card.';
};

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
