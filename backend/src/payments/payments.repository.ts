import type { PaymentInput, PaymentRecord, RecordStatus } from './payment.types';

/** Storage contract. The abstract class doubles as the Nest injection token. */
export abstract class PaymentsRepository {
  /**
   * Atomically starts the next attempt: creates the row, or increments it when the
   * payment matches and may be retried. Returns null when a new attempt is not allowed.
   */
  abstract claimAttempt(input: PaymentInput): Promise<PaymentRecord | null>;

  abstract findById(transactionId: string): Promise<PaymentRecord | null>;

  abstract saveResult(
    transactionId: string,
    attempt: number,
    status: RecordStatus,
    failureReason: string | null,
  ): Promise<void>;
}
