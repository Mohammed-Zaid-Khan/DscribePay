import { Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';
import { MAX_ATTEMPTS, STALE_PROCESSING_MS } from './payment.types';
import type { PaymentInput, PaymentRecord, RecordStatus } from './payment.types';
import { PaymentsRepository } from './payments.repository';

const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS payments (
    transaction_id  uuid PRIMARY KEY,
    amount_minor    integer     NOT NULL,
    currency        text        NOT NULL,
    cardholder_name text        NOT NULL,
    card_type       text        NOT NULL,
    card_last4      char(4)     NOT NULL,
    status          text        NOT NULL,
    attempts        integer     NOT NULL,
    failure_reason  text,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
  )`;

// One statement, so two simultaneous requests cannot both start an attempt.
const CLAIM_ATTEMPT = `
  INSERT INTO payments AS p (transaction_id, amount_minor, currency, cardholder_name,
                             card_type, card_last4, status, attempts)
  VALUES ($1, $2, $3, $4, $5, $6, 'processing', 1)
  ON CONFLICT (transaction_id) DO UPDATE
    SET status = 'processing', attempts = p.attempts + 1,
        failure_reason = NULL, updated_at = now()
    WHERE p.status <> 'success'
      AND p.attempts < $7
      AND (p.status <> 'processing' OR p.updated_at < now() - $8 * interval '1 millisecond')
      AND p.amount_minor = excluded.amount_minor
      AND p.currency = excluded.currency
      AND p.card_type = excluded.card_type
      AND p.card_last4 = excluded.card_last4
  RETURNING *`;

interface PaymentRow {
  transaction_id: string;
  amount_minor: number;
  currency: PaymentRecord['currency'];
  cardholder_name: string;
  card_type: PaymentRecord['cardType'];
  card_last4: string;
  status: RecordStatus;
  attempts: number;
  failure_reason: string | null;
  updated_at: Date;
}

const toRecord = (row: PaymentRow): PaymentRecord => ({
  transactionId: row.transaction_id,
  amountMinor: row.amount_minor,
  currency: row.currency,
  cardholderName: row.cardholder_name,
  cardType: row.card_type,
  cardLast4: row.card_last4,
  status: row.status,
  attempts: row.attempts,
  failureReason: row.failure_reason,
  updatedAt: row.updated_at,
});

export class PostgresPaymentsRepository
  extends PaymentsRepository
  implements OnModuleInit, OnModuleDestroy
{
  private readonly pool: Pool;

  constructor(connectionString: string) {
    super();
    this.pool = new Pool({ connectionString, max: 5 });
    // Neon closes idle connections; without a listener that would crash the process.
    this.pool.on('error', (error) => new Logger('Postgres').warn(error.message));
  }

  async onModuleInit() {
    await this.pool.query(CREATE_TABLE);
  }

  async onModuleDestroy() {
    await this.pool.end();
  }

  async claimAttempt(input: PaymentInput): Promise<PaymentRecord | null> {
    const { rows } = await this.pool.query<PaymentRow>(CLAIM_ATTEMPT, [
      input.transactionId,
      input.amountMinor,
      input.currency,
      input.cardholderName,
      input.cardType,
      input.cardLast4,
      MAX_ATTEMPTS,
      STALE_PROCESSING_MS,
    ]);
    return rows[0] ? toRecord(rows[0]) : null;
  }

  async findById(transactionId: string): Promise<PaymentRecord | null> {
    const { rows } = await this.pool.query<PaymentRow>(
      'SELECT * FROM payments WHERE transaction_id = $1',
      [transactionId],
    );
    return rows[0] ? toRecord(rows[0]) : null;
  }

  async saveResult(
    transactionId: string,
    attempt: number,
    status: RecordStatus,
    failureReason: string | null,
  ): Promise<void> {
    // Matching on the attempt number stops a late response overwriting a newer one.
    await this.pool.query(
      `UPDATE payments SET status = $3, failure_reason = $4, updated_at = now()
       WHERE transaction_id = $1 AND attempts = $2`,
      [transactionId, attempt, status, failureReason],
    );
  }
}
