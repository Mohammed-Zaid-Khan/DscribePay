import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MAX_ATTEMPTS, STORAGE_KEY } from '../config';
import { gateway } from '../services/gateway';
import { processPayment } from '../services/processPayment';
import type { AttemptRecord, PaymentDetails, PaymentStatus, Transaction } from '../types/payment';
import { INTERRUPTED_MESSAGE } from '../utils/errorMessages';
import { isTransaction, mergeHistory, upsertTransaction } from '../utils/history';

interface PaymentState {
  status: PaymentStatus;
  activeId: string | null;
  selectedId: string | null;
  history: Transaction[];

  /** `ownerId` is the signed-in user; it stays on this device and is never sent to the gateway. */
  pay: (details: PaymentDetails, ownerId?: string) => Promise<void>;
  retry: () => Promise<void>;
  reset: () => void;
  selectTransaction: (id: string | null) => void;
  recoverInterrupted: () => void;
  /** Removes the owner's transactions (all, without an owner), except the one on screen. */
  clearHistory: (ownerId?: string) => void;
  /** Gives transactions saved before sign-in existed to the user who signs in. */
  claimUnowned: (ownerId: string) => void;
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set, get) => {
      const runAttempt = async (transaction: Transaction) => {
        const startedAt = new Date().toISOString();
        const record: AttemptRecord = {
          attempt: transaction.attempts + 1,
          status: 'processing',
          startedAt,
        };
        const attempt: Transaction = {
          ...transaction,
          status: 'processing',
          attempts: record.attempt,
          failureReason: undefined,
          updatedAt: startedAt,
          attemptLog: [...(transaction.attemptLog ?? []), record],
        };
        // Set synchronously, so a second click already sees "processing".
        set((state) => ({
          status: 'processing',
          activeId: attempt.transactionId,
          history: upsertTransaction(state.history, attempt),
        }));

        const { transactionId, amountMinor, currency, cardholderName, cardType, cardLast4 } = attempt;
        const result = await processPayment(
          { transactionId, amountMinor, currency, cardholderName, cardType, cardLast4 },
          gateway,
        );

        const finishedAt = new Date().toISOString();
        const message = result.status === 'success' ? undefined : result.message;
        set((state) => ({
          status: result.status,
          history: upsertTransaction(state.history, {
            ...attempt,
            status: result.status,
            failureReason: message,
            updatedAt: finishedAt,
            attemptLog: [
              ...(transaction.attemptLog ?? []),
              { ...record, status: result.status, message, finishedAt },
            ],
          }),
        }));
      };

      return {
        status: 'idle',
        activeId: null,
        selectedId: null,
        history: [],

        pay: async (details, ownerId) => {
          if (get().status !== 'idle') return; // prevents double submission
          const now = new Date().toISOString();
          await runAttempt({
            ...details,
            ownerId,
            transactionId: crypto.randomUUID(),
            status: 'processing',
            attempts: 0,
            createdAt: now,
            updatedAt: now,
          });
        },

        retry: async () => {
          const { status, activeId, history } = get();
          const active = history.find((item) => item.transactionId === activeId);
          const retryable = status === 'failed' || status === 'timeout';
          if (!retryable || !active || active.attempts >= MAX_ATTEMPTS) return;
          await runAttempt(active);
        },

        reset: () => {
          if (get().status !== 'processing') set({ status: 'idle', activeId: null });
        },

        selectTransaction: (selectedId) => set({ selectedId }),

        clearHistory: (ownerId) =>
          set((state) => ({
            selectedId: null,
            history: state.history.filter(
              (item) =>
                item.transactionId === state.activeId || (ownerId && item.ownerId !== ownerId),
            ),
          })),

        claimUnowned: (ownerId) =>
          set((state) => ({
            history: state.history.map((item) => (item.ownerId ? item : { ...item, ownerId })),
          })),

        // A row still "processing" at startup was cut off: its real outcome is unknown.
        recoverInterrupted: () =>
          set((state) => ({
            history: state.history.map((item) =>
              item.status === 'processing'
                ? {
                    ...item,
                    status: 'timeout',
                    failureReason: INTERRUPTED_MESSAGE,
                    updatedAt: new Date().toISOString(),
                    attemptLog: item.attemptLog?.map((entry) =>
                      entry.status === 'processing'
                        ? { ...entry, status: 'timeout' as const, message: INTERRUPTED_MESSAGE }
                        : entry,
                    ),
                  }
                : item,
            ),
          })),
      };
    },
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: (state) => ({ history: state.history }),
      merge: (persisted, current) => {
        const stored = (persisted as { history?: unknown } | undefined)?.history;
        const rows = Array.isArray(stored) ? stored.filter(isTransaction) : [];
        return { ...current, history: mergeHistory(current.history, rows) };
      },
    },
  ),
);

export const useActiveTransaction = (): Transaction | undefined =>
  usePaymentStore((state) => state.history.find((item) => item.transactionId === state.activeId));
