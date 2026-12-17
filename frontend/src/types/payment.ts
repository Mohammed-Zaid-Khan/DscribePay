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

/** One try at charging the card, kept so the details view can show a timeline. */
export interface AttemptRecord {
  attempt: number;
  status: TransactionStatus;
  message?: string;
  startedAt: string;
  finishedAt?: string;
}

export interface Transaction extends PaymentPayload {
  status: TransactionStatus;
  attempts: number;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
  /** Optional so history saved by older versions still loads. */
  attemptLog?: AttemptRecord[];
  /** The demo user who made it. Kept on this device only, never sent to the gateway. */
  ownerId?: string;
}

export type HistoryFilter = 'all' | TransactionStatus;

export type HistorySort = 'newest' | 'oldest' | 'amount-desc' | 'amount-asc';

export interface HistoryStats {
  total: number;
  succeeded: number;
  successRate: number;
  /** Successful volume per currency, in minor units. */
  volume: Record<Currency, number>;
}

/** A finished payment's outcome: everything except one still processing. */
export type Outcome = Exclude<TransactionStatus, 'processing'>;

export type OutcomeCounts = Record<Outcome, number>;

/** One day of the activity chart: finished payments by their outcome. */
export interface DayActivity extends OutcomeCounts {
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** Short weekday, e.g. "Mon". */
  label: string;
  /** Full date for tooltips and the table view, e.g. "Mon, 14 Dec". */
  longLabel: string;
  total: number;
}

export interface HistoryInsights {
  outcomes: OutcomeCounts;
  /** Finished payments, the sum of `outcomes`. */
  finished: number;
  /** Oldest first, ending today. */
  days: DayActivity[];
  /** Mean time for the gateway to answer (success or failure), or null with none timed. */
  averageResponseMs: number | null;
  /** How many attempts went into that average. Timeouts are left out. */
  timedAttempts: number;
  /** Payments that needed more than one attempt. */
  retried: number;
  /** Of those, the ones that succeeded in the end. */
  rescued: number;
}

export interface TestCard {
  label: string;
  type: Exclude<CardType, 'unknown'>;
  number: string;
  cvv: string;
}
