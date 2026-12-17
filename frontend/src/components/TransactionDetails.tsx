import { useEffect, useRef } from 'react';
import { MAX_ATTEMPTS } from '../config';
import { usePaymentStore } from '../store/paymentStore';
import type { Transaction } from '../types/payment';
import { getCardLabel } from '../utils/cardType';
import { formatDateTime, formatMoney } from '../utils/formatting';
import { StatusPill } from './StatusPill';

/** Native modal dialog: traps focus, closes on Escape and returns focus to the opener. */
function DetailsDialog({ transaction, onClose }: { transaction: Transaction; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} aria-labelledby="details-title">
      <h2 id="details-title">Transaction details</h2>
      <dl>
        <dt>Transaction ID</dt>
        <dd>{transaction.transactionId}</dd>
        <dt>Status</dt>
        <dd>
          <StatusPill status={transaction.status} />
        </dd>
        <dt>Amount</dt>
        <dd>{formatMoney(transaction.amountMinor, transaction.currency)}</dd>
        <dt>Cardholder</dt>
        <dd>{transaction.cardholderName}</dd>
        <dt>Card</dt>
        <dd>
          {getCardLabel(transaction.cardType)} ending {transaction.cardLast4}
        </dd>
        <dt>Attempts</dt>
        <dd>
          {transaction.attempts} of {MAX_ATTEMPTS}
        </dd>
        {transaction.failureReason && (
          <>
            <dt>Reason</dt>
            <dd>{transaction.failureReason}</dd>
          </>
        )}
        <dt>Created</dt>
        <dd>{formatDateTime(transaction.createdAt)}</dd>
        <dt>Last updated</dt>
        <dd>{formatDateTime(transaction.updatedAt)}</dd>
      </dl>
      <button type="button" className="button button--primary" onClick={() => ref.current?.close()}>
        Close
      </button>
    </dialog>
  );
}

export function TransactionDetails() {
  const transaction = usePaymentStore((state) =>
    state.history.find((item) => item.transactionId === state.selectedId),
  );
  const select = usePaymentStore((state) => state.selectTransaction);

  if (!transaction) return null;
  return <DetailsDialog transaction={transaction} onClose={() => select(null)} />;
}
