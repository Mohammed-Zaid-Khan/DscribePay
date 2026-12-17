import type { PaymentInput } from './payment.types';

/** An idempotency key may only be reused for the very same payment. */
export const isSamePayment = (a: PaymentInput, b: PaymentInput): boolean =>
  a.amountMinor === b.amountMinor &&
  a.currency === b.currency &&
  a.cardType === b.cardType &&
  a.cardLast4 === b.cardLast4;
