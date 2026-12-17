import { MAX_ATTEMPTS, STALE_PROCESSING_MS } from './payment.types';
import type { PaymentInput, PaymentRecord, RecordStatus } from './payment.types';
import { isSamePayment } from './is-same-payment';
import { PaymentsRepository } from './payments.repository';

/** Used when DATABASE_URL is not set, and in tests. Data is lost on restart. */
export class InMemoryPaymentsRepository extends PaymentsRepository {
  private readonly records = new Map<string, PaymentRecord>();

  async claimAttempt(input: PaymentInput): Promise<PaymentRecord | null> {
    const existing = this.records.get(input.transactionId);
    if (existing) {
      const busy =
        existing.status === 'processing' &&
        Date.now() - existing.updatedAt.getTime() < STALE_PROCESSING_MS;
      const blocked =
        busy ||
        existing.status === 'success' ||
        existing.attempts >= MAX_ATTEMPTS ||
        !isSamePayment(existing, input);
      if (blocked) return null;
    }

    const record: PaymentRecord = {
      ...input,
      status: 'processing',
      attempts: (existing?.attempts ?? 0) + 1,
      failureReason: null,
      updatedAt: new Date(),
    };
    this.records.set(input.transactionId, record);
    return { ...record };
  }

  async findById(transactionId: string): Promise<PaymentRecord | null> {
    const record = this.records.get(transactionId);
    return record ? { ...record } : null;
  }

  async saveResult(
    transactionId: string,
    attempt: number,
    status: RecordStatus,
    failureReason: string | null,
  ): Promise<void> {
    const record = this.records.get(transactionId);
    if (!record || record.attempts !== attempt) return;
    this.records.set(transactionId, { ...record, status, failureReason, updatedAt: new Date() });
  }
}
