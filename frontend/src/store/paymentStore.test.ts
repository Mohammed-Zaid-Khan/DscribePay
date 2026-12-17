import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PaymentDetails } from '../types/payment';

const roll = vi.hoisted(() => ({ value: 0 }));

vi.mock('../services/gateway', async () => {
  const { createMockGateway } = await import('../services/mockGateway');
  return { gateway: createMockGateway(() => roll.value) };
});

const { usePaymentStore } = await import('./paymentStore');

const details: PaymentDetails = {
  amountMinor: 50000,
  currency: 'INR',
  cardholderName: 'Asha Rao',
  cardType: 'visa',
  cardLast4: '4242',
};

const store = () => usePaymentStore.getState();

const finish = async (run: Promise<void>, ms: number) => {
  await vi.advanceTimersByTimeAsync(ms);
  await run;
};

beforeEach(() => {
  vi.useFakeTimers();
  usePaymentStore.setState({ status: 'idle', activeId: null, history: [] });
});
afterEach(() => vi.useRealTimers());

describe('payment lifecycle', () => {
  it('moves from processing to success after about 2 seconds', async () => {
    roll.value = 0.1;
    const run = store().pay(details);
    expect(store().status).toBe('processing');
    await finish(run, 2000);
    expect(store().status).toBe('success');
  });

  it('ignores a double submission', async () => {
    roll.value = 0.1;
    const first = store().pay(details);
    void store().pay(details);
    await finish(first, 2000);
    expect(store().history).toHaveLength(1);
  });

  it('aborts after 6 seconds and reports a timeout', async () => {
    roll.value = 0.9;
    const run = store().pay(details);
    await vi.advanceTimersByTimeAsync(5999);
    expect(store().status).toBe('processing');
    await finish(run, 1);
    expect(store().status).toBe('timeout');
  });

  it('allows 3 attempts under one transaction ID, then stops', async () => {
    roll.value = 0.7;
    await finish(store().pay(details), 2000);
    const id = store().activeId;
    await finish(store().retry(), 2000);
    await finish(store().retry(), 2000);
    await finish(store().retry(), 2000);

    expect(store().history).toHaveLength(1);
    expect(store().history[0]).toMatchObject({ transactionId: id, attempts: 3, status: 'failed' });
  });
});
