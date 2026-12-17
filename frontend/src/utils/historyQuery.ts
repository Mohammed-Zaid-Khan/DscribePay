import type {
  HistoryFilter,
  HistorySort,
  HistoryStats,
  Transaction,
  TransactionStatus,
} from '../types/payment';
import { getCardLabel } from './cardType';

interface HistoryQuery {
  query: string;
  filter: HistoryFilter;
  sort: HistorySort;
}

const matchesQuery = (item: Transaction, query: string): boolean => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    item.transactionId,
    item.cardholderName,
    item.cardLast4,
    getCardLabel(item.cardType),
    (item.amountMinor / 100).toFixed(2),
    item.currency,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
};

const COMPARATORS: Record<HistorySort, (a: Transaction, b: Transaction) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  'amount-desc': (a, b) => b.amountMinor - a.amountMinor,
  'amount-asc': (a, b) => a.amountMinor - b.amountMinor,
};

export const queryHistory = (history: Transaction[], { query, filter, sort }: HistoryQuery) =>
  history
    .filter((item) => (filter === 'all' || item.status === filter) && matchesQuery(item, query))
    .sort(COMPARATORS[sort]);

export const countByStatus = (history: Transaction[]): Record<HistoryFilter, number> => {
  const counts: Record<HistoryFilter, number> = {
    all: history.length,
    processing: 0,
    success: 0,
    failed: 0,
    timeout: 0,
  };
  for (const item of history) counts[item.status as TransactionStatus] += 1;
  return counts;
};

export const getHistoryStats = (history: Transaction[]): HistoryStats => {
  const finished = history.filter((item) => item.status !== 'processing');
  const succeeded = finished.filter((item) => item.status === 'success');
  const volume = { INR: 0, USD: 0 };
  for (const item of succeeded) volume[item.currency] += item.amountMinor;
  return {
    total: history.length,
    succeeded: succeeded.length,
    successRate: finished.length ? Math.round((succeeded.length / finished.length) * 100) : 0,
    volume,
  };
};
