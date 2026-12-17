import { useEffect, useRef } from 'react';
import { usePaymentStore } from '../store/paymentStore';
import type { Transaction } from '../types/payment';
import { formatMoney } from '../utils/formatting';
import { printElement } from '../utils/print';
import { AttemptTimeline } from './AttemptTimeline';
import { PrinterIcon, XIcon } from './icons';
import { ReceiptDetails } from './ReceiptDetails';
import { StatusPill } from './StatusPill';

/** Native modal dialog: traps focus, closes on Escape and returns focus to the opener. */
function DetailsDialog({ transaction, onClose }: { transaction: Transaction; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  const log = transaction.attemptLog ?? [];

  return (
    <dialog
      ref={ref}
      className="dialog"
      onClose={onClose}
      aria-labelledby="details-title"
      // A click on the backdrop lands on the dialog itself.
      onClick={(event) => event.target === ref.current && ref.current?.close()}
    >
      <div className="dialog__head">
        <h2 id="details-title">Transaction details</h2>
        <button
          type="button"
          className="icon-button"
          aria-label="Close details"
          onClick={() => ref.current?.close()}
        >
          <XIcon size={18} />
        </button>
      </div>

      <div ref={bodyRef} className="dialog__body">
        <div className="dialog__summary">
          <p className="dialog__amount">{formatMoney(transaction.amountMinor, transaction.currency)}</p>
          <StatusPill status={transaction.status} />
        </div>
        <ReceiptDetails transaction={transaction} hideAmountAndStatus />

        {log.length > 0 && (
          <section aria-labelledby="timeline-title">
            <h3 id="timeline-title" className="section-title">
              Attempt timeline
            </h3>
            <AttemptTimeline log={log} />
          </section>
        )}
      </div>

      <div className="dialog__actions">
        <button type="button" className="button" onClick={() => printElement(bodyRef.current)}>
          <PrinterIcon size={16} /> Print
        </button>
        <button type="button" className="button button--primary" onClick={() => ref.current?.close()}>
          Done
        </button>
      </div>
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
