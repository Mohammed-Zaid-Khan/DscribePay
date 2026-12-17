export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

export type Currency = 'INR' | 'USD';

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

export type TransactionStatus = Exclude<PaymentStatus, 'idle'>;

/** Data entered in the form. Lives only in component state and is never persisted. */
export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export type PaymentFieldName = Exclude<keyof PaymentFormValues, 'currency'>;

export type FormErrors = Partial<Record<PaymentFieldName, string>>;

/** What leaves the form: no full card number and no CVV. */
export interface PaymentDetails {
  amountMinor: number;
  currency: Currency;
  cardholderName: string;
  cardType: CardType;
  cardLast4: string;
}

export interface PaymentPayload extends PaymentDetails {
  /** Idempotency key: identical for every retry of the same payment. */
  transactionId: string;
}

export type GatewayResponse =
  | { status: 'success' }
  | { status: 'failed'; reason: string }
  | { status: 'timeout' };

export type Gateway = (payload: PaymentPayload, signal: AbortSignal) => Promise<GatewayResponse>;

export type AttemptResult =
  | { status: 'success' }
  | { status: 'failed' | 'timeout'; message: string };

export interface Transaction extends PaymentPayload {
  status: TransactionStatus;
  attempts: number;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}
