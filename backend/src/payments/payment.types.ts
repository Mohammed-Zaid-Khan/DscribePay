export type Currency = 'INR' | 'USD';
export type CardType = 'visa' | 'mastercard' | 'amex';
export type RecordStatus = 'processing' | 'success' | 'failed' | 'timeout';

export interface PaymentInput {
  transactionId: string;
  amountMinor: number;
  currency: Currency;
  cardholderName: string;
  cardType: CardType;
  cardLast4: string;
}

export interface PaymentRecord extends PaymentInput {
  status: RecordStatus;
  attempts: number;
  failureReason: string | null;
  updatedAt: Date;
}

export type GatewayResponse =
  | { status: 'success' }
  | { status: 'failed'; reason: string }
  | { status: 'timeout' };

export const MAX_ATTEMPTS = 3;
/** A "processing" row older than this was abandoned (e.g. the server restarted). */
export const STALE_PROCESSING_MS = 10_000;
