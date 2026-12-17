import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MAX_ATTEMPTS, STORAGE_KEY } from '../config';
import { gateway } from '../services/gateway';
import { processPayment } from '../services/processPayment';
import type { PaymentDetails, PaymentStatus, Transaction } from '../types/payment';
import { INTERRUPTED_MESSAGE } from '../utils/errorMessages';
import { isTransaction, mergeHistory, upsertTransaction } from '../utils/history';

interface PaymentState {
  status: PaymentStatus;
  activeId: string | null;
  selectedId: string | null;
  history: Transaction[];

  pay: (details: PaymentDetails) => Promise<void>;
  retry: () => Promise<void>;
  reset: () => void;
  selectTransaction: (id: string | null) => void;
  recoverInterrupted: () => void;
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set, get) => {
      const runAttempt = async (transaction: Transaction) => {
        const attempt: Transaction = {
          ...transaction,
          status: 'processing',
          attempts: transaction.attempts + 1,
          failureReason: undefined,
          updatedAt: new Date().toISOString(),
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

        set((state) => ({
          status: result.status,
          history: upsertTransaction(state.history, {
            ...attempt,
            status: result.status,
            failureReason: result.status === 'success' ? undefined : result.message,
            updatedAt: new Date().toISOString(),
          }),
        }));
      };

      return {
        status: 'idle',
        activeId: null,
        selectedId: null,
        history: [],

        pay: async (details) => {
          if (get().status !== 'idle') return; // prevents double submission
          const now = new Date().toISOString();
          await runAttempt({
            ...details,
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
