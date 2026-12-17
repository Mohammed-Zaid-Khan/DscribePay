import type { Currency } from '../types/payment';
import { detectCardType, getCardLength } from './cardType';

export const onlyDigits = (value: string): string => value.replace(/\D/g, '');

export const formatCardNumber = (value: string): string => {
  const digits = onlyDigits(value);
  const limited = digits.slice(0, getCardLength(detectCardType(digits)));
  return limited.replace(/(\d{4})(?=\d)/g, '$1 ');
};

export const formatExpiry = (value: string): string => {
  // A pasted "MM/YYYY" is shortened to "MM/YY"
  const pasted = value.match(/^\s*(\d{1,2})\s*\/\s*20(\d{2})\s*$/);
  if (pasted) return `${pasted[1].padStart(2, '0')}/${pasted[2]}`;

  let digits = onlyDigits(value);
  // "5" can only mean May, so write it as "05"
  if (/^[2-9]/.test(digits)) digits = `0${digits}`;
  digits = digits.slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

export const formatCvv = (value: string): string => onlyDigits(value).slice(0, 4);

/** Keeps digits and a single decimal point with at most two decimals. */
export const formatAmountInput = (value: string): string => {
  const [whole, ...rest] = value.replace(/[^\d.]/g, '').split('.');
  return rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole;
};

/** Money is handled as integer minor units (paise/cents) to avoid float errors. */
export const toMinorUnits = (amount: string): number => Math.round(Number(amount) * 100);

export const formatMoney = (amountMinor: number, currency: Currency): string =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
  }).format(amountMinor / 100);

export const formatDateTime = (iso: string): string =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'medium' }).format(
    new Date(iso),
  );

/** Typed digits followed by dots for the ones still missing, for the card preview. */
export const maskCardNumber = (cardNumber: string): string => {
  const typed = onlyDigits(cardNumber);
  return typed.padEnd(getCardLength(detectCardType(typed)), '•').replace(/(.{4})(?=.)/g, '$1 ');
};
