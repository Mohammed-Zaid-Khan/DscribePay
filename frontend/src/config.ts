export const MAX_ATTEMPTS = 3;
export const REQUEST_TIMEOUT_MS = 6000;
/** After this long in "processing" we reassure the user that we are still working. */
export const SLOW_NOTICE_MS = 3000;
export const MAX_AMOUNT = 1_000_000;
export const CURRENCIES = ['INR', 'USD'] as const;
export const STORAGE_KEY = 'payment-gateway:history';
export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
