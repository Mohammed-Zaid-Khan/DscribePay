import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InMemoryPaymentsRepository } from './in-memory.repository';
import { isSimulatedOutcome, pickForcedOutcome, pickOutcome } from './outcome';
import type { PaymentInput } from './payment.types';

const input: PaymentInput = {
  transactionId: '3f8b1c52-9a4e-4d0b-8c1f-6a2d7e5b9c10',
  amountMinor: 50000,
  currency: 'INR',
  cardholderName: 'Asha Rao',
  cardType: 'visa',
  cardLast4: '4242',
};

test('splits outcomes 60 / 25 / 15', () => {
  assert.equal(pickOutcome(() => 0.59).response.status, 'success');
  assert.equal(pickOutcome(() => 0.6).response.status, 'failed');
  assert.equal(pickOutcome(() => 0.85).response.status, 'timeout');
});

test('refuses a second attempt while one is processing', async () => {
  const repository = new InMemoryPaymentsRepository();
  assert.ok(await repository.claimAttempt(input));
  assert.equal(await repository.claimAttempt(input), null);
});

test('allows at most 3 attempts', async () => {
  const repository = new InMemoryPaymentsRepository();
  for (const attempt of [1, 2, 3]) {
    assert.equal((await repository.claimAttempt(input))?.attempts, attempt);
    await repository.saveResult(input.transactionId, attempt, 'failed', 'Declined');
  }
  assert.equal(await repository.claimAttempt(input), null);
});

test('never re-runs a successful payment or accepts a changed amount', async () => {
  const repository = new InMemoryPaymentsRepository();
  await repository.claimAttempt(input);
  await repository.saveResult(input.transactionId, 1, 'failed', 'Declined');
  assert.equal(await repository.claimAttempt({ ...input, amountMinor: 1 }), null);
  await repository.claimAttempt(input);
  await repository.saveResult(input.transactionId, 2, 'success', null);
  assert.equal(await repository.claimAttempt(input), null);
});

test('a simulated outcome keeps the real timings, and unknown values are ignored', () => {
  assert.deepEqual(pickForcedOutcome('success'), { response: { status: 'success' }, delayMs: 2000 });
  assert.equal(pickForcedOutcome('failed').response.status, 'failed');
  assert.equal(pickForcedOutcome('timeout').delayMs, 8000);
  assert.equal(isSimulatedOutcome('timeout'), true);
  assert.equal(isSimulatedOutcome('refund'), false);
  assert.equal(isSimulatedOutcome(undefined), false);
});
