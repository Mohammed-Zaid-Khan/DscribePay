import { describe, expect, it } from 'vitest';
import type { Transaction } from '../types/payment';
import { toCsv } from './exportCsv';
import { maskFromLast4, formatRelativeTime } from './formatting';
import { countByStatus, getHistoryStats, queryHistory } from './historyQuery';
import { getProcessingView } from './processing';

const make = (overrides: Partial<Transaction>): Transaction => ({
  transactionId: 'id',
  amountMinor: 1000,
  currency: 'INR',
  cardholderName: 'Asha Rao',
  cardType: 'visa',
  cardLast4: '4242',
  status: 'success',
  attempts: 1,
  createdAt: '2026-12-17T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:02.000Z',
  ...overrides,
});

const history = [
  make({ transactionId: 'a', amountMinor: 50000, createdAt: '2026-12-17T09:00:00.000Z' }),
  make({ transactionId: 'b', status: 'failed', cardholderName: 'Ravi Kumar', cardLast4: '4444' }),
  make({ transactionId: 'c', status: 'timeout', currency: 'USD', amountMinor: 2900 }),
  make({ transactionId: 'd', currency: 'USD', amountMinor: 9900, createdAt: '2026-12-17T11:00:00.000Z' }),
];

describe('history queries', () => {
  it('filters by status and searches name, last 4 and amount', () => {
    const base = { query: '', filter: 'all' as const, sort: 'newest' as const };
    expect(queryHistory(history, { ...base, filter: 'failed' }).map((t) => t.transactionId)).toEqual(['b']);
    expect(queryHistory(history, { ...base, query: 'ravi' })).toHaveLength(1);
    expect(queryHistory(history, { ...base, query: '4444' })).toHaveLength(1);
    expect(queryHistory(history, { ...base, query: '500.00' })[0].transactionId).toBe('a');
  });

  it('sorts by date and amount without changing the original list', () => {
    const base = { query: '', filter: 'all' as const };
    expect(queryHistory(history, { ...base, sort: 'newest' })[0].transactionId).toBe('d');
    expect(queryHistory(history, { ...base, sort: 'amount-desc' })[0].transactionId).toBe('a');
    expect(history[0].transactionId).toBe('a');
  });

  it('counts statuses and sums only successful volume per currency', () => {
    expect(countByStatus(history)).toMatchObject({ all: 4, success: 2, failed: 1, timeout: 1 });
    expect(getHistoryStats(history)).toEqual({
      total: 4,
      succeeded: 2,
      successRate: 50,
      volume: { INR: 50000, USD: 9900 },
    });
    expect(getHistoryStats([]).successRate).toBe(0);
  });
});

describe('CSV export', () => {
  it('quotes cells and neutralises formula-like values', () => {
    const csv = toCsv([make({ cardholderName: '=HYPERLINK("x")' })]);
    const [header, row] = csv.split('\r\n');
    expect(header.startsWith('"Transaction ID","Status"')).toBe(true);
    expect(row).toContain(`"'=HYPERLINK(""x"")"`);
    expect(row).toContain('"10.00","INR"');
  });
});

describe('display helpers', () => {
  it('masks all but the last 4 digits at the card length', () => {
    expect(maskFromLast4('4242', 'visa')).toBe('•••• •••• •••• 4242');
    expect(maskFromLast4('0005', 'amex')).toBe('•••• •••• •••0 005');
  });

  it('formats relative times', () => {
    const now = new Date('2026-12-17T12:00:00.000Z').getTime();
    expect(formatRelativeTime('2026-12-17T11:59:50.000Z', now)).toBe('just now');
    expect(formatRelativeTime('2026-12-17T11:55:00.000Z', now)).toBe('5 minutes ago');
    expect(formatRelativeTime('2026-12-16T12:00:00.000Z', now)).toBe('yesterday');
  });

  it('moves through processing stages and counts down to the 6 second limit', () => {
    expect(getProcessingView(0).stages.map((s) => s.state)).toEqual(['active', 'todo', 'todo']);
    expect(getProcessingView(1600).stages.map((s) => s.state)).toEqual(['done', 'done', 'active']);
    expect(getProcessingView(3000)).toMatchObject({ timeUsed: 0.5, secondsLeft: 3 });
    expect(getProcessingView(9000)).toMatchObject({ timeUsed: 1, secondsLeft: 0 });
  });
});
