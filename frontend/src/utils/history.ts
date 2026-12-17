import type { Transaction } from '../types/payment';

/** Insert or replace by transaction ID, so retries never create duplicate rows. */
export const upsertTransaction = (history: Transaction[], next: Transaction): Transaction[] =>
  history.some((item) => item.transactionId === next.transactionId)
    ? history.map((item) => (item.transactionId === next.transactionId ? next : item))
    : [next, ...history];

/** Combines two copies of history (e.g. from two tabs); the newest version of each wins. */
export const mergeHistory = (current: Transaction[], stored: Transaction[]): Transaction[] => {
  const byId = new Map<string, Transaction>();
  for (const item of [...current, ...stored]) {
    const existing = byId.get(item.transactionId);
    if (!existing || item.updatedAt > existing.updatedAt) byId.set(item.transactionId, item);
  }
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

/** localStorage can be edited or corrupted, so only well-formed rows are accepted. */
export const isTransaction = (value: unknown): value is Transaction => {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.transactionId === 'string' &&
    typeof item.amountMinor === 'number' &&
    (item.currency === 'INR' || item.currency === 'USD') &&
    typeof item.status === 'string' &&
    typeof item.attempts === 'number' &&
    typeof item.createdAt === 'string' &&
    typeof item.updatedAt === 'string'
  );
};
