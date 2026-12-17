import { useEffect, useRef } from 'react';
import { useActiveTransaction, usePaymentStore } from '../store/paymentStore';
import { useUiStore } from '../store/uiStore';
import { formatMoney } from '../utils/formatting';

/**
 * A payment can finish while the user is looking at history.
 * Then a toast tells them the outcome they would otherwise miss.
 */
export const usePaymentNotifications = (): void => {
  const status = usePaymentStore((state) => state.status);
  const transaction = useActiveTransaction();
  const view = useUiStore((state) => state.view);
  const notify = useUiStore((state) => state.notify);
  const previous = useRef(status);

  useEffect(() => {
    const finished = previous.current === 'processing' && status !== 'processing';
    previous.current = status;
    if (!finished || view === 'checkout' || !transaction) return;
    const amount = formatMoney(transaction.amountMinor, transaction.currency);
    if (status === 'success') notify(`Payment of ${amount} succeeded`, 'success');
    else if (status === 'failed') notify(`Payment of ${amount} failed`, 'error');
    else if (status === 'timeout') notify(`Payment of ${amount} timed out`, 'error');
  }, [status, view, transaction, notify]);
};
