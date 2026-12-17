import { describe, expect, it } from 'vitest';
import type { AttemptRecord, Transaction } from '../types/payment';
import { getInsights, localDateKey, percentOf } from './insights';

// Local-time dates, so the day buckets match whatever time zone the tests run in.
const NOW = new Date(2026, 11, 17, 15, 0, 0);
const at = (daysAgo: number, hour = 12): string =>
  new Date(2026, 11, 17 - daysAgo, hour, 0, 0).toISOString();

const attempt = (status: AttemptRecord['status'], tookMs: number, n = 1): AttemptRecord => ({
  attempt: n,
  status,
  startedAt: new Date(2026, 11, 17, 10, 0, 0).toISOString(),
  finishedAt: new Date(new Date(2026, 11, 17, 10, 0, 0).getTime() + tookMs).toISOString(),
});

const make = (overrides: Partial<Transaction>): Transaction => ({
  transactionId: 'id',
  amountMinor: 1000,
  currency: 'INR',
  cardholderName: 'Asha Rao',
  cardType: 'visa',
  cardLast4: '4242',
  status: 'success',
  attempts: 1,
  createdAt: at(0),
  updatedAt: at(0),
  ...overrides,
});

describe('insights', () => {
  it('counts finished outcomes and leaves a payment in progress out', () => {
    const insights = getInsights(
      [
        make({ status: 'success' }),
        make({ status: 'success' }),
        make({ status: 'failed' }),
        make({ status: 'timeout' }),
        make({ status: 'processing' }),
      ],
      NOW,
    );
    expect(insights.outcomes).toEqual({ success: 2, timeout: 1, failed: 1 });
    expect(insights.finished).toBe(4);
  });

  it('buckets the last seven days by local date, oldest first, and skips older payments', () => {
    const insights = getInsights(
      [
        make({ createdAt: at(0, 23) }),
        make({ createdAt: at(0, 0), status: 'failed' }),
        make({ createdAt: at(6) }),
        make({ createdAt: at(7) }),
      ],
      NOW,
    );
    expect(insights.days).toHaveLength(7);
    expect(insights.days[6].date).toBe(localDateKey(NOW));
    expect(insights.days[6]).toMatchObject({ success: 1, failed: 1, timeout: 0, total: 2 });
    expect(insights.days[0]).toMatchObject({ success: 1, total: 1 });
    expect(insights.days.reduce((sum, day) => sum + day.total, 0)).toBe(3);
  });

  it('labels each day with its weekday', () => {
    const { days } = getInsights([], NOW);
    expect(days[6].label).toBe('Thu');
    expect(days[6].longLabel).toBe('Thu 17 Dec');
  });

  it('averages gateway response time without timeouts', () => {
    const insights = getInsights(
      [
        make({ attemptLog: [attempt('failed', 2000, 1), attempt('success', 3000, 2)], attempts: 2 }),
        make({ status: 'timeout', attemptLog: [attempt('timeout', 6000)] }),
        make({ attemptLog: undefined }),
      ],
      NOW,
    );
    expect(insights.averageResponseMs).toBe(2500);
    expect(insights.timedAttempts).toBe(2);
  });

  it('has no average when nothing was timed', () => {
    expect(getInsights([make({})], NOW).averageResponseMs).toBeNull();
  });

  it('counts payments a retry rescued', () => {
    const insights = getInsights(
      [
        make({ attempts: 2, status: 'success' }),
        make({ attempts: 3, status: 'failed' }),
        make({ attempts: 1, status: 'success' }),
      ],
      NOW,
    );
    expect(insights.retried).toBe(2);
    expect(insights.rescued).toBe(1);
  });

  it('works out whole-number shares', () => {
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(0, 0)).toBe(0);
  });
});
