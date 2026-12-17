import { MAX_AMOUNT } from '../config';
import type { FormErrors, PaymentDetails, PaymentFormValues } from '../types/payment';
import { detectCardType, getCardLength, getCvvLength } from './cardType';
import { onlyDigits, toMinorUnits } from './formatting';

/** Luhn checksum: catches mistyped card numbers before they reach the gateway. */
export const passesLuhn = (digits: string): boolean => {
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) digit = digit * 2 > 9 ? digit * 2 - 9 : digit * 2;
    sum += digit;
  }
  return digits.length > 0 && sum % 10 === 0;
};

export const validateName = (name: string): string | undefined => {
  const trimmed = name.trim();
  if (!trimmed) return 'Enter the name on the card.';
  if (trimmed.length < 2) return 'Name is too short.';
  if (!/^[\p{L}\p{M} .'-]+$/u.test(trimmed)) return 'Use letters only.';
  return undefined;
};

export const validateCardNumber = (value: string): string | undefined => {
  const digits = onlyDigits(value);
  if (!digits) return 'Enter the card number.';
  const type = detectCardType(digits);
  if (type === 'unknown') return 'We accept Visa, Mastercard and Amex.';
  if (digits.length !== getCardLength(type)) return 'Card number is incomplete.';
  if (!passesLuhn(digits)) return 'Card number is not valid.';
  return undefined;
};

export const validateExpiry = (value: string, now = new Date()): string | undefined => {
  if (!value) return 'Enter the expiry date.';
  const match = value.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return 'Use the MM/YY format.';
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return 'Month must be between 01 and 12.';
  // A card stays valid until the end of its expiry month.
  const monthsLeft = (year - now.getFullYear()) * 12 + (month - 1 - now.getMonth());
  if (monthsLeft < 0) return 'This card has expired.';
  if (monthsLeft > 20 * 12) return 'Expiry year is too far ahead.';
  return undefined;
};

export const validateCvv = (cvv: string, cardNumber: string): string | undefined => {
  const length = getCvvLength(detectCardType(onlyDigits(cardNumber)));
  if (!cvv) return 'Enter the CVV.';
  return new RegExp(`^\\d{${length}}$`).test(cvv) ? undefined : `CVV must be ${length} digits.`;
};

export const validateAmount = (amount: string): string | undefined => {
  if (!amount) return 'Enter an amount.';
  if (!/^\d+(\.\d{0,2})?$/.test(amount)) return 'Enter a valid amount.';
  if (Number(amount) < 1) return 'Minimum amount is 1.';
  if (Number(amount) > MAX_AMOUNT) return `Maximum amount is ${MAX_AMOUNT.toLocaleString('en-IN')}.`;
  return undefined;
};

export const validateForm = (values: PaymentFormValues): FormErrors => {
  const errors: FormErrors = {
    cardholderName: validateName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, values.cardNumber),
    amount: validateAmount(values.amount),
  };
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};

export const toPaymentDetails = (values: PaymentFormValues): PaymentDetails => {
  const digits = onlyDigits(values.cardNumber);
  return {
    amountMinor: toMinorUnits(values.amount),
    currency: values.currency,
    cardholderName: values.cardholderName.trim(),
    cardType: detectCardType(digits),
    cardLast4: digits.slice(-4),
  };
};
