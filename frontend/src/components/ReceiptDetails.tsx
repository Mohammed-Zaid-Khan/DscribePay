import { MAX_ATTEMPTS, MERCHANT } from '../config';
import { useCopy } from '../hooks/useCopy';
import type { Transaction } from '../types/payment';
import { getCardLabel } from '../utils/cardType';
import { formatDateTime, formatMoney } from '../utils/formatting';
import { CopyIcon } from './icons';
import { StatusPill } from './StatusPill';

interface ReceiptDetailsProps {
  transaction: Transaction;
  /** The result screen already shows these two in its header. */
  hideAmountAndStatus?: boolean;
}

/** The facts of one payment as a description list, used on the result screen and in details. */
export function ReceiptDetails({ transaction, hideAmountAndStatus }: ReceiptDetailsProps) {
  const copy = useCopy();

  return (
    <dl className="receipt">
      {!hideAmountAndStatus && (
        <>
          <div>
            <dt>Amount</dt>
            <dd className="receipt__amount">
              {formatMoney(transaction.amountMinor, transaction.currency)}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusPill status={transaction.status} />
            </dd>
          </div>
        </>
      )}
      <div>
        <dt>Paid to</dt>
        <dd>{MERCHANT.name}</dd>
      </div>
      <div>
        <dt>Card</dt>
        <dd>
          {getCardLabel(transaction.cardType)} •••• {transaction.cardLast4}
        </dd>
      </div>
      <div>
        <dt>Cardholder</dt>
        <dd>{transaction.cardholderName}</dd>
      </div>
      <div>
        <dt>Attempts</dt>
        <dd>
          {transaction.attempts} of {MAX_ATTEMPTS}
        </dd>
      </div>
      <div>
        <dt>Date</dt>
        <dd>{formatDateTime(transaction.updatedAt)}</dd>
      </div>
      <div className="receipt__id">
        <dt>Transaction ID</dt>
        <dd>
          <code>{transaction.transactionId}</code>
          <button
            type="button"
            className="icon-button no-print"
            aria-label="Copy transaction ID"
            title="Copy transaction ID"
            onClick={() => void copy(transaction.transactionId, 'Transaction ID')}
          >
            <CopyIcon size={14} />
          </button>
        </dd>
      </div>
    </dl>
  );
}
