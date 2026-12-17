import {
  ConflictException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { setTimeout as sleep } from 'node:timers/promises';
import { isSamePayment } from './is-same-payment';
import { pickForcedOutcome, pickOutcome, type SimulatedOutcome } from './outcome';
import { MAX_ATTEMPTS } from './payment.types';
import type { GatewayResponse, PaymentInput } from './payment.types';
import { PaymentsRepository } from './payments.repository';

@Injectable()
export class PaymentsService {
  constructor(private readonly repository: PaymentsRepository) {}

  /** `simulate` lets a demo choose the outcome; without it the outcome is random. */
  async pay(input: PaymentInput, simulate?: SimulatedOutcome): Promise<GatewayResponse> {
    const claimed = await this.repository.claimAttempt(input);
    if (!claimed) return this.explainRefusal(input);

    const { response, delayMs } = simulate ? pickForcedOutcome(simulate) : pickOutcome();
    const save = () =>
      this.repository.saveResult(
        input.transactionId,
        claimed.attempts,
        response.status,
        response.status === 'failed' ? response.reason : null,
      );

    // A timeout is recorded immediately, so the row is free when the client retries at 6s.
    if (response.status === 'timeout') {
      await save();
      await sleep(delayMs);
    } else {
      await sleep(delayMs);
      await save();
    }
    return response;
  }

  private async explainRefusal(input: PaymentInput): Promise<GatewayResponse> {
    const record = await this.repository.findById(input.transactionId);
    if (!record) throw new ConflictException('Payment could not be started');
    if (!isSamePayment(record, input)) {
      throw new UnprocessableEntityException('Transaction ID was used for a different payment');
    }
    // Already charged: replay the result instead of charging again.
    if (record.status === 'success') return { status: 'success' };
    if (record.status !== 'processing' && record.attempts >= MAX_ATTEMPTS) {
      return { status: 'failed', reason: 'Maximum number of attempts reached' };
    }
    throw new ConflictException('This payment is already being processed');
  }
}
