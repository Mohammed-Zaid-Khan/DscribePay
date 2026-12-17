import type { Currency, TestCard } from './types/payment';

export const MAX_ATTEMPTS = 3;
export const REQUEST_TIMEOUT_MS = 6000;
/** After this long in "processing" we reassure the user that we are still working. */
export const SLOW_NOTICE_MS = 3000;
export const MAX_AMOUNT = 1_000_000;
export const CURRENCIES = ['INR', 'USD'] as const;
export const STORAGE_KEY = 'payment-gateway:history';
export const UI_STORAGE_KEY = 'payment-gateway:ui';
export const AUTH_STORAGE_KEY = 'payment-gateway:auth';
/** Demo accounts (name, email, salted password hash) kept on this device. */
export const ACCOUNTS_STORAGE_KEY = 'payment-gateway:accounts';
export const TOAST_DURATION_MS = 4000;
export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export const MERCHANT = {
  name: 'Northwind Studio',
  description: 'Order #NW-2048 · Design subscription',
  initials: 'NS',
};

/** One-tap amounts, per currency, in major units. */
export const QUICK_AMOUNTS: Record<Currency, number[]> = {
  INR: [499, 999, 2499, 4999],
  USD: [9, 29, 49, 99],
};

/** Public test numbers that pass the Luhn check. */
export const TEST_CARDS: TestCard[] = [
  { label: 'Visa', type: 'visa', number: '4242424242424242', cvv: '123' },
  { label: 'Mastercard', type: 'mastercard', number: '5555555555554444', cvv: '123' },
  { label: 'Amex', type: 'amex', number: '378282246310005', cvv: '1234' },
];

/** Shown one after another on the processing screen, by elapsed time. */
export const PROCESSING_STAGES = [
  { afterMs: 0, label: 'Encrypting card details' },
  { afterMs: 700, label: 'Contacting your bank' },
  { afterMs: 1500, label: 'Waiting for authorisation' },
] as const;
